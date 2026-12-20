const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

function normalizeForComparison(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getWordSet(str) {
  return new Set(
    normalizeForComparison(str)
      .split(' ')
      .filter((w) => w.length > 2)
  );
}

function isNearDuplicate(a, b) {
  const normA = normalizeForComparison(a);
  const normB = normalizeForComparison(b);
  if (!normA || !normB) return true;
  if (normA === normB) return true;

  const setA = getWordSet(normA);
  const setB = getWordSet(normB);
  if (setA.size === 0 || setB.size === 0) return false;

  let overlap = 0;
  for (const w of setA) {
    if (setB.has(w)) overlap++;
  }
  const jaccard = overlap / (setA.size + setB.size - overlap);
  return jaccard >= 0.82;
}

/**
 * Extracts a JSON array/object from Gemini output safely, even if wrapped in code fences.
 */
export function parseJsonResponse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty response received from Gemini AI.');
  }

  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fences if present
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch && fenceMatch[1]) {
      return JSON.parse(fenceMatch[1].trim());
    }
    // Try extracting the outermost JSON object or array
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse structured JSON from AI response.');
  }
}

/**
 * Validates, normalizes, and deduplicates MCQs returned by Gemini.
 */
export function validateQuestions(rawQuestions, requestedDifficulty, maxCount, existingQuestions = []) {
  if (!Array.isArray(rawQuestions)) return [];

  const valid = [];
  const seenTexts = existingQuestions.map((q) => q.question);

  for (const item of rawQuestions) {
    if (valid.length >= maxCount) break;
    if (!item || typeof item !== 'object') continue;

    const questionText = typeof item.question === 'string' ? item.question.trim() : '';
    if (questionText.length < 10) continue;

    if (!Array.isArray(item.options) || item.options.length !== 4) continue;
    const options = item.options.map((opt) =>
      typeof opt === 'string' ? opt.replace(/^[A-D][.)]\s*/i, '').trim() : ''
    );

    if (options.some((opt) => opt.length === 0)) continue;

    // Ensure all 4 options are distinct
    const uniqueOptionSet = new Set(options.map((o) => normalizeForComparison(o)));
    if (uniqueOptionSet.size !== 4) continue;

    // Resolve correctAnswerIndex (0..3)
    let correctIndex = -1;
    if (Number.isInteger(item.correctAnswerIndex) && item.correctAnswerIndex >= 0 && item.correctAnswerIndex <= 3) {
      correctIndex = item.correctAnswerIndex;
    } else if (typeof item.correctAnswerIndex === 'string' && /^[0-3]$/.test(item.correctAnswerIndex.trim())) {
      correctIndex = parseInt(item.correctAnswerIndex.trim(), 10);
    } else if (typeof item.correctAnswer === 'string') {
      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(item.correctAnswer.trim().toUpperCase());
      if (letterIdx !== -1) {
        correctIndex = letterIdx;
      } else {
        const matchIdx = options.findIndex(
          (o) => normalizeForComparison(o) === normalizeForComparison(item.correctAnswer)
        );
        if (matchIdx !== -1) correctIndex = matchIdx;
      }
    }

    if (correctIndex < 0 || correctIndex > 3) continue;

    // Validate difficulty label
    let diff = typeof item.difficulty === 'string' ? item.difficulty.trim().toLowerCase() : '';
    if (!VALID_DIFFICULTIES.has(diff)) {
      diff = requestedDifficulty === 'mixed' ? 'medium' : requestedDifficulty;
    }

    // Validate explanation
    const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
    if (explanation.length < 10) continue;

    // Optional per-option wrong-answer reasons
    let optionExplanations = null;
    if (Array.isArray(item.optionExplanations) && item.optionExplanations.length === 4) {
      const cleanedNotes = item.optionExplanations.map((n) => (typeof n === 'string' ? n.trim() : ''));
      if (cleanedNotes.every((n) => n.length > 0)) {
        optionExplanations = cleanedNotes;
      }
    }

    // Check duplicates against previously accepted questions
    const isDup = seenTexts.some((prev) => isNearDuplicate(prev, questionText));
    if (isDup) continue;

    seenTexts.push(questionText);
    valid.push({
      question: questionText,
      options,
      correctAnswerIndex: correctIndex,
      difficulty: diff,
      explanation,
      ...(optionExplanations ? { optionExplanations } : {}),
    });
  }

  return valid;
}
