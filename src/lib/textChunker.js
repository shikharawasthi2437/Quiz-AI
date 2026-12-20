import { MAX_CONTEXT_CHARS } from './constants';

/**
 * Normalizes raw PDF extracted text while preserving paragraph/page breaks.
 */
export function cleanExtractedText(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Selects a balanced representative slice of text when a PDF exceeds maxChars.
 * Samples evenly across the entire document so later chapters are represented too.
 */
export function preparePdfContext(rawText, maxChars = MAX_CONTEXT_CHARS) {
  const cleaned = cleanExtractedText(rawText);
  if (cleaned.length <= maxChars) {
    return {
      text: cleaned,
      wasTruncated: false,
      originalLength: cleaned.length,
      usedLength: cleaned.length,
    };
  }

  // Split by page markers if present, otherwise by paragraphs
  const segments = cleaned.includes('--- Page ')
    ? cleaned.split(/(?=--- Page \d+ ---)/).filter(Boolean)
    : cleaned.split(/\n\n+/).filter(Boolean);

  // Choose evenly spaced segments until budget is reached
  const avgSegLen = Math.max(1, Math.floor(cleaned.length / segments.length));
  const targetSegments = Math.max(3, Math.floor(maxChars / avgSegLen));

  const selected = [];
  let usedChars = 0;

  if (segments.length <= targetSegments) {
    return {
      text: cleaned.slice(0, maxChars),
      wasTruncated: true,
      originalLength: cleaned.length,
      usedLength: maxChars,
    };
  }

  const step = (segments.length - 1) / Math.max(1, targetSegments - 1);
  const pickedIndices = new Set();

  for (let i = 0; i < targetSegments; i++) {
    const idx = Math.min(segments.length - 1, Math.round(i * step));
    if (pickedIndices.has(idx)) continue;
    pickedIndices.add(idx);

    const seg = segments[idx].trim();
    if (!seg) continue;

    if (usedChars + seg.length + 2 > maxChars) {
      const remaining = maxChars - usedChars;
      if (remaining > 300) {
        selected.push(seg.slice(0, remaining));
        usedChars += remaining;
      }
      break;
    }

    selected.push(seg);
    usedChars += seg.length + 2;
  }

  const result = selected.join('\n\n').trim();
  return {
    text: result,
    wasTruncated: true,
    originalLength: cleaned.length,
    usedLength: result.length,
  };
}

/**
 * Splits text into non-overlapping chunks for multi-batch generation on large quizzes.
 */
export function splitTextIntoChunks(text, numChunks) {
  const cleaned = cleanExtractedText(text);
  if (numChunks <= 1 || cleaned.length < 2500) return [cleaned];

  const chunkSize = Math.ceil(cleaned.length / numChunks);
  const chunks = [];

  let start = 0;
  while (start < cleaned.length && chunks.length < numChunks) {
    let end = Math.min(cleaned.length, start + chunkSize);
    if (end < cleaned.length) {
      // Snap to nearest paragraph or sentence boundary
      const nextBreak = cleaned.lastIndexOf('\n\n', end);
      if (nextBreak > start + chunkSize * 0.6) {
        end = nextBreak;
      }
    }
    const piece = cleaned.slice(start, end).trim();
    if (piece.length > 0) chunks.push(piece);
    start = end;
  }

  return chunks.length > 0 ? chunks : [cleaned];
}
