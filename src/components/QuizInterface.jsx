'use client';

import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  Send,
  LayoutGrid,
} from 'lucide-react';
import DifficultyBadge from './DifficultyBadge';
import ConfirmSubmitDialog from './ConfirmSubmitDialog';
import { formatDuration } from '@/lib/constants';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizInterface({
  questions,
  mode,
  answers,
  checkedMap,
  markedSet,
  startedAt,
  generationNote,
  onSelectAnswer,
  onCheckAnswer,
  onToggleMark,
  onSubmitQuiz,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isPractice = mode === 'practice';
  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const selectedIndex = answers[currentQuestion.id];
  const hasSelected = typeof selectedIndex === 'number';
  const isChecked = isPractice && Boolean(checkedMap[currentQuestion.id]);
  const isMarked = markedSet.has(currentQuestion.id);
  const isCorrect = isChecked && selectedIndex === currentQuestion.correctAnswerIndex;

  const answeredCount = questions.filter((q) => typeof answers[q.id] === 'number').length;
  const markedCount = markedSet.size;
  const progressPercent = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  useEffect(() => {
    const tick = () => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  function getFeedbackText() {
    if (!isChecked) return '';
    if (isCorrect) {
      return currentQuestion.explanation;
    }

    const wrongNote = currentQuestion.optionExplanations?.[selectedIndex];
    const rightNote = currentQuestion.optionExplanations?.[currentQuestion.correctAnswerIndex];
    if (wrongNote && rightNote) {
      return `${wrongNote} ${rightNote} ${currentQuestion.explanation}`.replace(/\s+/g, ' ').trim();
    }
    if (wrongNote) {
      return `${wrongNote} ${currentQuestion.explanation}`;
    }
    return currentQuestion.explanation;
  }

  function getNavButtonClasses(q, idx) {
    const isCurrent = idx === currentIndex;
    const ans = answers[q.id];
    const qAnswered = typeof ans === 'number';
    const qMarked = markedSet.has(q.id);
    const qChecked = isPractice && Boolean(checkedMap[q.id]);

    let base =
      'relative flex h-9 w-full items-center justify-center rounded-lg border text-xs font-semibold transition-colors cursor-pointer ';

    if (isCurrent) {
      base += 'ring-2 ring-[#2563EB] ring-offset-1 ';
    }

    if (qChecked) {
      if (ans === q.correctAnswerIndex) {
        return base + 'border-[#16A34A] bg-[#DCFCE7] text-[#15803D]';
      }
      return base + 'border-[#DC2626] bg-[#FEE2E2] text-[#B91C1C]';
    }

    if (qMarked) {
      return base + 'border-[#F59E0B] bg-[#FEF3C7] text-[#B45309]';
    }

    if (qAnswered) {
      return base + 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]';
    }

    return base + 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]';
  }

  return (
    <div className="space-y-5">
      {generationNote && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-sm text-[#1E40AF]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
          <p>{generationNote}</p>
        </div>
      )}

      {/* Top progress strip */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-semibold text-[#0F172A]">
              Question {currentIndex + 1} of {total}
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
            <span className="text-xs font-medium text-[#64748B]">
              {answeredCount} of {total} answered ({progressPercent}%)
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#0F172A]">
              <Clock className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              {formatDuration(elapsedSeconds)}
            </span>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="inline-flex lg:hidden items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              Questions
            </button>
          </div>
        </div>

        <div className="mt-3">
          <progress
            className="quiz-progress"
            value={answeredCount}
            max={total}
            aria-label={`Quiz completion: ${answeredCount} of ${total} questions answered`}
          />
        </div>
      </div>

      {/* Main layout: Question card + Navigation sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_18rem]">
        {/* Question Card */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-7 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs font-bold text-[#0F172A]">
                Q{currentIndex + 1}
              </span>
              <DifficultyBadge difficulty={currentQuestion.difficulty} />
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                {isPractice ? 'Practice Mode' : 'Exam Mode'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleMark(currentQuestion.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isMarked
                  ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#B45309]'
                  : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {isMarked ? 'Marked for Review' : 'Mark for Review'}
            </button>
          </div>

          <h2 className="mt-5 text-lg font-semibold leading-snug text-[#0F172A] sm:text-xl">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Answer options">
            {currentQuestion.options.map((option, optIdx) => {
              const isSelected = selectedIndex === optIdx;
              const isOptionCorrect = optIdx === currentQuestion.correctAnswerIndex;

              let cardClass =
                'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#0F172A]';
              let badgeClass = 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]';

              if (isChecked) {
                if (isOptionCorrect) {
                  cardClass = 'border-[#16A34A] bg-[#F0FDF4] text-[#0F172A] ring-1 ring-[#16A34A]';
                  badgeClass = 'border-[#16A34A] bg-[#16A34A] text-white';
                } else if (isSelected && !isOptionCorrect) {
                  cardClass = 'border-[#DC2626] bg-[#FEF2F2] text-[#0F172A] ring-1 ring-[#DC2626]';
                  badgeClass = 'border-[#DC2626] bg-[#DC2626] text-white';
                } else {
                  cardClass = 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]';
                }
              } else if (isSelected) {
                cardClass = 'border-[#2563EB] bg-[#EFF6FF] text-[#0F172A] ring-1 ring-[#2563EB]';
                badgeClass = 'border-[#2563EB] bg-[#2563EB] text-white';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isChecked}
                  onClick={() => onSelectAnswer(currentQuestion.id, optIdx)}
                  className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                    isChecked ? 'cursor-default' : 'cursor-pointer'
                  } ${cardClass}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${badgeClass}`}
                  >
                    {OPTION_LETTERS[optIdx]}
                  </span>
                  <span className="flex-1 pt-0.5 text-sm leading-relaxed font-medium">
                    {option}
                  </span>
                  {isChecked && isOptionCorrect && (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]"
                      aria-label="Correct answer"
                    />
                  )}
                  {isChecked && isSelected && !isOptionCorrect && (
                    <XCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
                      aria-label="Incorrect selection"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Practice Mode: Check Answer button (before reveal) */}
          {isPractice && !isChecked && (
            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-xs text-[#64748B]">
                {hasSelected
                  ? 'Click Check Answer to verify your choice and see the explanation.'
                  : 'Select an option above to check your answer.'}
              </p>
              <button
                type="button"
                disabled={!hasSelected}
                onClick={() => onCheckAnswer(currentQuestion.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:text-[#64748B] cursor-pointer"
              >
                Check Answer
              </button>
            </div>
          )}

          {/* Practice Mode: Instant Feedback & Explanation (after check) */}
          {isChecked && (
            <div
              className={`mt-5 rounded-xl border p-4 ${
                isCorrect
                  ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                  : 'border-[#FECACA] bg-[#FEF2F2]'
              }`}
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />
                ) : (
                  <XCircle className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
                )}
                <span
                  className={`text-sm font-bold ${
                    isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]'
                  }`}
                >
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#0F172A]">{getFeedbackText()}</p>
            </div>
          )}

          {/* Bottom Prev / Next / Submit navigation */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>

            <div className="flex items-center gap-2.5">
              {currentIndex < total - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowConfirm(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#15803D] cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Question Navigation Panel */}
        <aside
          className={`${
            mobileNavOpen ? 'block' : 'hidden'
          } lg:block rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs h-fit lg:sticky lg:top-20`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F172A]">Question Navigator</h3>
            <span className="text-xs font-medium text-[#64748B]">
              {total - answeredCount} left
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setMobileNavOpen(false);
                }}
                aria-label={`Go to question ${idx + 1}${
                  markedSet.has(q.id) ? ', marked for review' : ''
                }${typeof answers[q.id] === 'number' ? ', answered' : ', unanswered'}`}
                className={getNavButtonClasses(q, idx)}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-[#2563EB] bg-[#EFF6FF]" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-[#E2E8F0] bg-[#FFFFFF]" />
              <span>Unanswered ({total - answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-[#F59E0B] bg-[#FEF3C7]" />
              <span>Marked for Review ({markedCount})</span>
            </div>
            {isPractice && (
              <>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm border border-[#16A34A] bg-[#DCFCE7]" />
                  <span>Correct</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm border border-[#DC2626] bg-[#FEE2E2]" />
                  <span>Incorrect</span>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit Quiz
          </button>
        </aside>
      </div>

      <ConfirmSubmitDialog
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => {
          setShowConfirm(false);
          onSubmitQuiz();
        }}
        totalQuestions={total}
        answeredCount={answeredCount}
        markedCount={markedCount}
      />
    </div>
  );
}
