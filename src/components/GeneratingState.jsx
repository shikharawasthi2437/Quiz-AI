'use client';

import { Sparkles, Loader2 } from 'lucide-react';
import DifficultyBadge from './DifficultyBadge';

export default function GeneratingState({ fileName, questionCount, difficulty, mode }) {
  return (
    <div
      className="mx-auto max-w-lg rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-12 text-center shadow-xs sm:px-10"
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
        <Sparkles className="h-7 w-7" aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-xl font-bold tracking-tight text-[#0F172A]">
        Generating Your Quiz
      </h1>
      <p className="mt-2 text-sm text-[#64748B]">
        Google Gemini AI is reading <span className="font-medium text-[#0F172A]">{fileName}</span>{' '}
        and crafting up to {questionCount} questions strictly from your material.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <DifficultyBadge difficulty={difficulty} />
        <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
          {mode === 'practice' ? 'Practice Mode' : 'Exam Mode'}
        </span>
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-[#2563EB]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        <span>This usually takes 5–20 seconds...</span>
      </div>

      <p className="mt-6 text-xs text-[#94A3B8]">
        Questions are validated for clarity, uniqueness, and exact grounding in your PDF.
      </p>
    </div>
  );
}
