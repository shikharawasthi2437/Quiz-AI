import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import {
  MIN_CUSTOM_QUESTIONS,
  MAX_CUSTOM_QUESTIONS,
  MIN_EXTRACTED_CHARS,
  getDifficultyBreakdown,
} from '@/lib/constants';
import { preparePdfContext, splitTextIntoChunks } from '@/lib/textChunker';
import { parseJsonResponse, validateQuestions } from '@/lib/quizValidator';

export const runtime = 'nodejs';
export const maxDuration = 60;

const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard', 'mixed']);
const BATCH_SIZE = 20;

function getDifficultyInstruction(difficulty, count) {
  if (difficulty === 'easy') {
    return `Generate ALL ${count} questions at "easy" difficulty.
Focus on: clear definitions, basic facts, key terms, dates/numbers (if in the PDF), and fundamental concepts directly stated in the text. Keep distractors clearly distinguishable for a student who read the material.`;
  }
  if (difficulty === 'medium') {
    return `Generate ALL ${count} questions at "medium" difficulty.
Focus on: conceptual understanding, comparing/contrasting ideas, cause-and-effect relationships, and practical applications grounded strictly in the text. Avoid trivial copy-paste recall questions.`;
  }
  if (difficulty === 'hard') {
    return `Generate ALL ${count} questions at "hard" difficulty.
Focus on: analytical reasoning, synthesizing multiple points from the text, deeper implications, subtle distinctions, and challenging yet strictly fair distractors. Every correct answer must still be unambiguously supported by the PDF.`;
  }

  const { easy, medium, hard } = getDifficultyBreakdown(count, 'mixed');
  return `Generate a MIXED set of ${count} questions with this target distribution:
- ${easy} "easy" questions (definitions, basic facts, fundamental concepts)
- ${medium} "medium" questions (conceptual understanding, comparisons, practical applications)
- ${hard} "hard" questions (analytical reasoning, deeper comprehension, challenging fair options)
Label every question accurately with "easy", "medium", or "hard".`;
}

function buildPrompt({ content, count, difficulty, avoidList }) {
  const difficultyGuide = getDifficultyInstruction(difficulty, count);
  const avoidBlock =
    avoidList.length > 0
      ? `\nDO NOT repeat or closely paraphrase any of these already-generated questions:\n${avoidList
          .slice(-40)
          .map((q, i) => `${i + 1}. ${q}`)
          .join('\n')}\n`
      : '';

  return `You are an expert educational assessment designer creating multiple-choice questions (MCQs) STRICTLY from the provided study PDF text.

TASK:
Create up to ${count} high-quality MCQ questions based ONLY on the PDF excerpt below.

DIFFICULTY REQUIREMENTS:
${difficultyGuide}

STRICT RULES:
1. Ground EVERY question, option, and explanation 100% in the provided PDF text. NEVER invent, assume, or add outside facts.
2. If the PDF text does not contain enough distinct information for ${count} solid questions, generate FEWER questions instead of fabricating content.
3. Each question must have EXACTLY 4 distinct, clear options (no "All of the above" / "None of the above" unless strictly necessary, no duplicate options).
4. Exactly ONE option must be unambiguously correct.
5. Avoid ambiguous wording, trick questions, or duplicate questions covering the exact same fact.
6. Set "correctAnswerIndex" to the 0-based index (0, 1, 2, or 3) of the single correct option.
7. Include a clear "explanation" (2-3 simple sentences) explaining why the correct answer is right according to the PDF.
8. Include "optionExplanations": an array of exactly 4 short, simple sentences (one per option index 0..3). For the correct option, briefly state why it is right. For each incorrect option, explain in 1 simple sentence why it is wrong based on the PDF.
9. Randomize the position of the correct answer across indices 0, 1, 2, and 3.
${avoidBlock}
OUTPUT FORMAT (return valid JSON ONLY, no markdown fences, no commentary):
{
  "questions": [
    {
      "question": "Clear question text grounded in the PDF?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswerIndex": 0,
      "difficulty": "easy",
      "explanation": "2-3 simple sentences explaining the right answer based on the PDF.",
      "optionExplanations": [
        "Why option 0 is right or wrong.",
        "Why option 1 is right or wrong.",
        "Why option 2 is right or wrong.",
        "Why option 3 is right or wrong."
      ]
    }
  ]
}

STUDY PDF TEXT:
"""
${content}
"""`;
}

const DEFAULT_MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
];

function extractResponseText(response) {
  if (typeof response?.text === 'string' && response.text.trim().length > 0) {
    return response.text;
  }
  const parts = response?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    const joined = parts
      .map((p) => (typeof p?.text === 'string' ? p.text : ''))
      .join('')
      .trim();
    if (joined.length > 0) return joined;
  }
  return '';
}

function isModelUnavailableError(err) {
  const status = Number(err?.status || err?.statusCode || 0);
  const lower = String(err?.message || '').toLowerCase();
  return (
    status === 404 ||
    lower.includes('not found') ||
    lower.includes('is not supported') ||
    lower.includes('not available') ||
    lower.includes('deprecated')
  );
}

async function generateBatch(ai, modelCandidates, { content, count, difficulty, avoidList }) {
  const prompt = buildPrompt({ content, count, difficulty, avoidList });
  let lastError = null;

  for (const modelName of modelCandidates) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: difficulty === 'hard' ? 0.5 : 0.4,
        },
      });

      const rawText = extractResponseText(response);
      if (!rawText) {
        const blockReason = response?.promptFeedback?.blockReason;
        if (blockReason) {
          throw new Error(`Gemini blocked this request (${blockReason}). Try a different PDF section.`);
        }
        throw new Error('Empty response received from Gemini AI.');
      }

      const parsed = parseJsonResponse(rawText);
      const rawQuestions = Array.isArray(parsed) ? parsed : parsed?.questions;

      if (!Array.isArray(rawQuestions)) {
        throw new Error('AI response did not contain a valid list of questions.');
      }

      return rawQuestions;
    } catch (err) {
      lastError = err;
      if (isModelUnavailableError(err)) {
        console.warn(`[generate-quiz] Model ${modelName} unavailable, trying next candidate.`);
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('No available Gemini model could fulfill the request.');
}

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_api_key') {
      return NextResponse.json(
        {
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY to your .env.local file (or Vercel Environment Variables) and restart the server.',
          code: 'MISSING_API_KEY',
        },
        { status: 503 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
    const difficulty = typeof body?.difficulty === 'string' ? body.difficulty.trim().toLowerCase() : 'mixed';
    const parsedCount = Number(body?.questionCount);

    if (rawText.length < MIN_EXTRACTED_CHARS) {
      return NextResponse.json(
        { error: 'The uploaded PDF does not contain enough readable text to generate a quiz.' },
        { status: 400 }
      );
    }

    if (!VALID_DIFFICULTIES.has(difficulty)) {
      return NextResponse.json(
        { error: 'Invalid difficulty level. Choose easy, medium, hard, or mixed.' },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(parsedCount) ||
      parsedCount < MIN_CUSTOM_QUESTIONS ||
      parsedCount > MAX_CUSTOM_QUESTIONS
    ) {
      return NextResponse.json(
        {
          error: `Question count must be a whole number between ${MIN_CUSTOM_QUESTIONS} and ${MAX_CUSTOM_QUESTIONS}.`,
        },
        { status: 400 }
      );
    }

    const { text: preparedText, wasTruncated } = preparePdfContext(rawText);
    const ai = new GoogleGenAI({ apiKey });
    const envModel = process.env.GEMINI_MODEL?.trim();
    const modelCandidates = envModel
      ? [envModel, ...DEFAULT_MODEL_CANDIDATES.filter((m) => m !== envModel)]
      : DEFAULT_MODEL_CANDIDATES;

    // Split into balanced batches for larger question counts
    const numBatches = Math.ceil(parsedCount / BATCH_SIZE);
    const chunks = splitTextIntoChunks(preparedText, numBatches);

    const collected = [];
    for (let i = 0; i < numBatches; i++) {
      const remaining = parsedCount - collected.length;
      if (remaining <= 0) break;

      const batchTarget = Math.min(remaining, Math.ceil(remaining / (numBatches - i)));
      const chunkContent = chunks[i % chunks.length];

      // Determine batch difficulty when mixed
      let batchDifficulty = difficulty;
      if (difficulty === 'mixed' && numBatches > 1) {
        batchDifficulty = 'mixed';
      }

      const rawQuestions = await generateBatch(ai, modelCandidates, {
        content: chunkContent,
        count: batchTarget,
        difficulty: batchDifficulty,
        avoidList: collected.map((q) => q.question),
      });

      const validBatch = validateQuestions(rawQuestions, difficulty, remaining, collected);
      collected.push(...validBatch);
    }

    if (collected.length === 0) {
      return NextResponse.json(
        {
          error:
            'Could not generate valid questions from this PDF. The document may not contain enough factual study material.',
        },
        { status: 422 }
      );
    }

    // Assign stable IDs
    const questions = collected.map((q, idx) => ({
      id: `q-${idx + 1}`,
      ...q,
    }));

    const note =
      questions.length < parsedCount
        ? `Generated ${questions.length} of ${parsedCount} requested questions based on the available information in your PDF (no facts were fabricated).`
        : wasTruncated
          ? 'Your PDF was very long, so representative sections from across the entire document were sampled.'
          : null;

    return NextResponse.json({
      questions,
      requestedCount: parsedCount,
      generatedCount: questions.length,
      difficulty,
      wasTruncated,
      note,
    });
  } catch (err) {
    const status = Number(err?.status || err?.statusCode || 0);
    const message = String(err?.message || '');
    const lower = message.toLowerCase();

    console.error('[generate-quiz] Error:', message);

    if (status === 429 || lower.includes('quota') || lower.includes('rate limit') || lower.includes('resource_exhausted')) {
      return NextResponse.json(
        {
          error: 'Gemini API rate limit or quota exceeded. Please wait a minute and try again.',
          code: 'RATE_LIMITED',
        },
        { status: 429 }
      );
    }

    if (
      status === 401 ||
      status === 403 ||
      lower.includes('api key not valid') ||
      lower.includes('invalid api key') ||
      lower.includes('api_key_invalid')
    ) {
      return NextResponse.json(
        {
          error: 'The configured GEMINI_API_KEY is invalid or unauthorized. Please check your key and try again.',
          code: 'INVALID_API_KEY',
        },
        { status: 401 }
      );
    }

    if (
      status === 404 ||
      lower.includes('not found') ||
      lower.includes('is not supported')
    ) {
      return NextResponse.json(
        {
          error:
            'The configured Gemini model is not available for this API key. Try setting GEMINI_MODEL=gemini-3.5-flash-lite in your environment variables.',
          code: 'MODEL_NOT_FOUND',
        },
        { status: 502 }
      );
    }

    if (lower.includes('parse') || lower.includes('json') || lower.includes('valid list of questions')) {
      return NextResponse.json(
        {
          error:
            'Gemini AI returned an unexpected response format. Please try generating again (or try fewer questions).',
          code: 'INVALID_AI_RESPONSE',
        },
        { status: 502 }
      );
    }

    if (lower.includes('timeout') || lower.includes('deadline')) {
      return NextResponse.json(
        {
          error: 'The AI request timed out. Try requesting fewer questions or uploading a shorter PDF.',
          code: 'TIMEOUT',
        },
        { status: 504 }
      );
    }

    // Include a brief sanitized reason (strip any accidental keys or URLs)
    const sanitized = message
      .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted]')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);

    return NextResponse.json(
      {
        error: sanitized
          ? `Failed to generate quiz questions from Gemini AI (${sanitized}).`
          : 'Failed to generate quiz questions from Gemini AI. Please try again in a moment.',
        code: 'GENERATION_FAILED',
      },
      { status: 500 }
    );
  }
}
