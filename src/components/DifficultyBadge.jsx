'use client';

const STYLES = {
  easy: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
  medium: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  hard: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]',
  mixed: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
};

const LABELS = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  mixed: 'Mixed',
};

export default function DifficultyBadge({ difficulty = 'medium', className = '' }) {
  const key = String(difficulty).toLowerCase();
  const style = STYLES[key] || STYLES.medium;
  const label = LABELS[key] || 'Medium';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      {label}
    </span>
  );
}
