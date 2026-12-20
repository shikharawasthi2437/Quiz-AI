'use client';

import { useState } from 'react';
import { Sparkles, Check, BookOpenCheck, ClipboardCheck, AlertCircle } from 'lucide-react';
import {
  QUESTION_COUNTS,
  MIN_CUSTOM_QUESTIONS,
  MAX_CUSTOM_QUESTIONS,
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  getDifficultyBreakdown,
} from '@/lib/constants';

export default function QuizConfig({
  questionCount,
  onQuestionCountChange,
  difficulty,
  onDifficultyChange,
  mode,
  onModeChange,
  canGenerate,
  isGenerating,
  onGenerate,
  errorMessage,
}) {
  const [isCustomMode, setIsCustomMode] = useState(
    !QUESTION_COUNTS.includes(questionCount)
  );
  const [customValue, setCustomValue] = useState(
    QUESTION_COUNTS.includes(questionCount) ? '' : String(questionCount)
  );

  const mixedBreakdown = getDifficultyBreakdown(questionCount, 'mixed');

  function handlePresetClick(count) {
    setIsCustomMode(false);
    setCustomValue('');
    onQuestionCountChange(count);
  }

  function handleCustomToggle() {
    setIsCustomMode(true);
    if (!customValue) {
      setCustomValue(String(questionCount));
    }
  }

  function handleCustomInputChange(e) {
    const val = e.target.value;
    setCustomValue(val);
    const num = parseInt(val, 10);
    if (!Number.isNaN(num) && num >= MIN_CUSTOM_QUESTIONS && num <= MAX_CUSTOM_QUESTIONS) {
      onQuestionCountChange(num);
    }
  }

  const customNumber = parseInt(customValue, 10);
  const isCustomInvalid =
    isCustomMode &&
    (customValue.trim() === '' ||
      Number.isNaN(customNumber) ||
      customNumber < MIN_CUSTOM_QUESTIONS ||
      customNumber > MAX_CUSTOM_QUESTIONS);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 shadow-xs">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-[#0F172A]">2. Configure Your Quiz</h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Customize how many questions to generate, difficulty level, and quiz experience.
        </p>
      </div>

      {/* Question Count */}
      <fieldset className="mb-6">
        <legend className="mb-2.5 text-sm font-medium text-[#0F172A]">
          Number of Questions
        </legend>
        <div className="flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((count) => {
            const active = !isCustomMode && questionCount === count;
            return (
              <button
                key={count}
                type="button"
                onClick={() => handlePresetClick(count)}
                disabled={isGenerating}
                className={`min-w-[3.25rem] rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-xs'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                {count}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleCustomToggle}
            disabled={isGenerating}
            className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
              isCustomMode
                ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            Custom
          </button>
        </div>

        {isCustomMode && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label htmlFor="custom-question-count" className="text-xs font-medium text-[#64748B]">
              Enter count ({MIN_CUSTOM_QUESTIONS}–{MAX_CUSTOM_QUESTIONS}):
            </label>
            <input
              id="custom-question-count"
              type="number"
              inputMode="numeric"
              min={MIN_CUSTOM_QUESTIONS}
              max={MAX_CUSTOM_QUESTIONS}
              value={customValue}
              onChange={handleCustomInputChange}
              disabled={isGenerating}
              placeholder="e.g. 12"
              className="w-28 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
            {isCustomInvalid && (
              <span className="text-xs font-medium text-[#DC2626]">
                Please enter a number between {MIN_CUSTOM_QUESTIONS} and {MAX_CUSTOM_QUESTIONS}.
              </span>
            )}
          </div>
        )}
      </fieldset>

      {/* Difficulty Level */}
      <fieldset className="mb-6">
        <legend className="mb-2.5 text-sm font-medium text-[#0F172A]">Difficulty Level</legend>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DIFFICULTY_OPTIONS.map((opt) => {
            const active = difficulty === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onDifficultyChange(opt.id)}
                disabled={isGenerating}
                className={`relative rounded-xl border p-3.5 text-left transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'border-[#2563EB] bg-[#EFF6FF]/70 ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F172A]">{opt.label}</span>
                  {active && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{opt.description}</p>
                {opt.id === 'mixed' && active && !isCustomInvalid && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#1D4ED8] border border-[#BFDBFE]">
                    {mixedBreakdown.easy} Easy · {mixedBreakdown.medium} Medium · {mixedBreakdown.hard} Hard
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Quiz Mode */}
      <fieldset className="mb-6">
        <legend className="mb-2.5 text-sm font-medium text-[#0F172A]">Quiz Mode</legend>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            const Icon = opt.id === 'practice' ? BookOpenCheck : ClipboardCheck;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onModeChange(opt.id)}
                disabled={isGenerating}
                className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'border-[#2563EB] bg-[#EFF6FF]/70 ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-[#2563EB]' : 'text-[#64748B]'}`}
                      aria-hidden="true"
                    />
                    {opt.label}
                  </span>
                  {active && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{opt.description}</p>
              </button>
            );
          })}
        </div>
      </fieldset>

      {errorMessage && (
        <div
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <p className="leading-snug">{errorMessage}</p>
        </div>
      )}

      <button
        type="button"
        onClick={onGenerate}
        disabled={!canGenerate || isGenerating || isCustomInvalid}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:text-[#64748B] cursor-pointer"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>
          {canGenerate
            ? `Generate ${isCustomInvalid ? '' : questionCount + ' '}Quiz Questions`
            : 'Upload a PDF to Generate Quiz'}
        </span>
      </button>
    </div>
  );
}
