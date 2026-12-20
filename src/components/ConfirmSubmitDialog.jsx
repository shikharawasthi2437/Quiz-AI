'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ConfirmSubmitDialog({
  open,
  onClose,
  onConfirm,
  totalQuestions,
  answeredCount,
  markedCount,
}) {
  const dialogRef = useRef(null);
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleDialogClose() {
    const dialog = dialogRef.current;
    const action = dialog?.returnValue || '';
    if (dialog) dialog.returnValue = '';

    if (action === 'confirm') {
      onConfirm();
    } else {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      aria-labelledby="confirm-submit-title"
      className="rounded-2xl"
    >
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xl">
        <div className="flex items-start gap-3.5">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              unansweredCount > 0
                ? 'bg-[#FEF3C7] text-[#D97706]'
                : 'bg-[#DCFCE7] text-[#16A34A]'
            }`}
          >
            {unansweredCount > 0 ? (
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h1 id="confirm-submit-title" className="text-lg font-bold text-[#0F172A]">
              Submit Quiz?
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              {unansweredCount > 0
                ? `You have ${unansweredCount} unanswered ${
                    unansweredCount === 1 ? 'question' : 'questions'
                  }. Are you sure you want to submit now?`
                : 'You have answered all questions. Submit to view your final score and full explanations.'}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-xl bg-[#F8FAFC] p-3.5 border border-[#E2E8F0] text-center">
          <div>
            <p className="text-lg font-bold text-[#16A34A]">{answeredCount}</p>
            <p className="text-xs text-[#64748B]">Answered</p>
          </div>
          <div>
            <p className="text-lg font-bold text-[#DC2626]">{unansweredCount}</p>
            <p className="text-xs text-[#64748B]">Unanswered</p>
          </div>
          <div>
            <p className="text-lg font-bold text-[#D97706]">{markedCount}</p>
            <p className="text-xs text-[#64748B]">For Review</p>
          </div>
        </div>

        <form method="dialog" className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="submit"
            value="cancel"
            autoFocus
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            Keep Reviewing
          </button>
          <button
            type="submit"
            value="confirm"
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            Submit Quiz
          </button>
        </form>
      </div>
    </dialog>
  );
}
