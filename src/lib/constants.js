export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_FILE_SIZE_LABEL = '10 MB';

export const QUESTION_COUNTS = [5, 10, 15, 20, 30, 50];
export const MIN_CUSTOM_QUESTIONS = 1;
export const MAX_CUSTOM_QUESTIONS = 50;

export const MIN_EXTRACTED_CHARS = 80;
export const MAX_CONTEXT_CHARS = 65000;

export const DIFFICULTY_OPTIONS = [
  {
    id: 'easy',
    label: 'Easy',
    description: 'Definitions, basic facts, and fundamental concepts.',
  },
  {
    id: 'medium',
    label: 'Medium',
    description: 'Conceptual questions, comparisons, and practical applications.',
  },
  {
    id: 'hard',
    label: 'Hard',
    description: 'Analytical questions, deeper understanding, and challenging options.',
  },
  {
    id: 'mixed',
    label: 'Mixed',
    description: 'Balanced mix: 30% Easy, 40% Medium, and 30% Hard.',
  },
];

export const MODE_OPTIONS = [
  {
    id: 'practice',
    label: 'Practice Mode',
    description: 'Instant feedback, answer highlights, and explanations after every question.',
  },
  {
    id: 'exam',
    label: 'Exam Mode',
    description: 'No answers or hints during the test. Score and review appear after submission.',
  },
];

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function getDifficultyBreakdown(count, difficulty) {
  if (difficulty !== 'mixed') {
    return {
      easy: difficulty === 'easy' ? count : 0,
      medium: difficulty === 'medium' ? count : 0,
      hard: difficulty === 'hard' ? count : 0,
    };
  }
  const easy = Math.round(count * 0.3);
  const hard = Math.round(count * 0.3);
  const medium = Math.max(0, count - easy - hard);
  return { easy, medium, hard };
}
