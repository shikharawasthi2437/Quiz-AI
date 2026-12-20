'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  RotateCcw,
  Home,
  Clock,
  Award,
  FileText,
} from 'lucide-react';
import DifficultyBadge from './DifficultyBadge';
import { formatDuration } from '@/lib/constants';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function ResultsPage({
  questions,
  answers,
  timeTakenSeconds,
  fileName,
  mode,
  onRetake,
  onBackHome,
}) {
  const [filter, setFilter] = useState('all');

  const total = questions.length;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const reviewedItems = questions.map((q, idx) => {
    const selectedIndex = answers[q.id];
    const isUnattempted = typeof selectedIndex !== 'number';
    const isCorrect = !isUnattempted && selectedIndex === q.correctAnswerIndex;

    if (isUnattempted) unattemptedCount++;
    else if (isCorrect) correctCount++;
    else incorrectCount++;

    return {
      ...q,
      number: idx + 1,
      selectedIndex,
      isUnattempted,
      isCorrect,
    };
  });

  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const filteredItems = reviewedItems.filter((item) => {
    if (filter === 'correct') return item.isCorrect;
    if (filter === 'incorrect') return !item.isCorrect && !item.isUnattempted;
    if (filter === 'unattempted') return item.isUnattempted;
    return true;
  });

  let scoreColor = 'text-[#2563EB]';
  let performanceLabel = 'Good Effort';
  if (percentage >= 80) {
    scoreColor = 'text-[#16A34A]';
    performanceLabel = 'Excellent Work!';
  } else if (percentage >= 60) {
    scoreColor = 'text-[#2563EB]';
    performanceLabel = 'Solid Understanding';
  } else if (percentage >= 40) {
    scoreColor = 'text-[#D97706]';
    performanceLabel = 'Keep Practicing';
  } else {
    scoreColor = 'text-[#DC2626]';
    performanceLabel = 'Needs Review';
  }

  return (
    <div className="space-y-6">
      {/* Score Summary Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Quiz Completed · {mode === 'practice' ? 'Practice Mode' : 'Exam Mode'}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {performanceLabel}
            </h1>
            {fileName && (
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#64748B]">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{fileName}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
            <div className="text-center">
              <p className={`text-4xl font-extrabold tracking-tight ${scoreColor}`}>
                {percentage}%
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#64748B]">Final Score</p>
            </div>
            <div className="h-12 w-px bg-[#E2E8F0]" aria-hidden="true" />
            <div className="text-center">
              <p className="text-2xl font-bold text-[#0F172A]">
                {correctCount}/{total}
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-medium text-[#64748B]">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {formatDuration(timeTakenSeconds)}
              </p>
            </div>
          </div>
        </div>

        {/* Stat breakdown */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-xs font-medium text-[#64748B]">Total Questions</p>
            <p className="mt-1 text-2xl font-bold text-[#0F172A]">{total}</p>
          </div>
          <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <p className="text-xs font-medium text-[#15803D]">Correct</p>
            <p className="mt-1 text-2xl font-bold text-[#16A34A]">{correctCount}</p>
          </div>
          <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4">
            <p className="text-xs font-medium text-[#B91C1C]">Incorrect</p>
            <p className="mt-1 text-2xl font-bold text-[#DC2626]">{incorrectCount}</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-xs font-medium text-[#64748B]">Unattempted</p>
            <p className="mt-1 text-2xl font-bold text-[#64748B]">{unattemptedCount}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retake Quiz
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Home className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            Back to Home
          </button>
        </div>
      </section>

      {/* Detailed Answer Review */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Detailed Answer Review</h2>
            <p className="mt-0.5 text-sm text-[#64748B]">
              Compare your answers against the correct solutions and PDF-based explanations.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter reviewed questions">
            {[
              { id: 'all', label: `All (${total})` },
              { id: 'incorrect', label: `Incorrect (${incorrectCount})` },
              { id: 'correct', label: `Correct (${correctCount})` },
              ...(unattemptedCount > 0
                ? [{ id: 'unattempted', label: `Unattempted (${unattemptedCount})` }]
                : []),
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 space-y-5">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] py-10 text-center text-sm text-[#64748B]">
              No questions match this filter.
            </div>
          ) : (
            filteredItems.map((item) => {
              const studentAnswerText = item.isUnattempted
                ? 'Not answered'
                : `${OPTION_LETTERS[item.selectedIndex]}. ${item.options[item.selectedIndex]}`;
              const correctAnswerText = `${OPTION_LETTERS[item.correctAnswerIndex]}. ${
                item.options[item.correctAnswerIndex]
              }`;

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-xs font-bold text-[#0F172A]">
                        Q{item.number}
                      </span>
                      <DifficultyBadge difficulty={item.difficulty} />
                    </div>

                    {item.isUnattempted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold text-[#64748B]">
                        <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Unattempted
                      </span>
                    ) : item.isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-semibold text-[#B91C1C]">
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Incorrect
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-[#0F172A]">{item.question}</h3>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div
                      className={`rounded-lg border p-3 text-sm ${
                        item.isUnattempted
                          ? 'border-[#E2E8F0] bg-[#F8FAFC]'
                          : item.isCorrect
                            ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                            : 'border-[#FECACA] bg-[#FEF2F2]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        Your Answer
                      </p>
                      <p
                        className={`mt-1 font-medium ${
                          item.isUnattempted
                            ? 'text-[#64748B]'
                            : item.isCorrect
                              ? 'text-[#15803D]'
                              : 'text-[#B91C1C]'
                        }`}
                      >
                        {studentAnswerText}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-sm">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#15803D]">
                        Correct Answer
                      </p>
                      <p className="mt-1 font-medium text-[#15803D]">{correctAnswerText}</p>
                    </div>
                  </div>

                  <div className="mt-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#0F172A]">Explanation</p>
                    <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                      {!item.isUnattempted &&
                      !item.isCorrect &&
                      item.optionExplanations?.[item.selectedIndex]
                        ? `${item.optionExplanations[item.selectedIndex]} ${item.explanation}`
                        : item.explanation}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
