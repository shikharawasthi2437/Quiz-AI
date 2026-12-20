'use client';

import { BookOpen, ArrowLeft } from 'lucide-react';

export default function Header({ showBackToHome = false, onGoHome, badge }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold tracking-tight text-[#0F172A]">PDFQuiz</span>
            <span className="rounded-md bg-[#EFF6FF] px-1.5 py-0.5 text-xs font-semibold text-[#2563EB]">
              AI
            </span>
          </span>
        </button>

        <nav className="flex items-center gap-4">
          {badge && (
            <span className="hidden sm:inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#64748B]">
              {badge}
            </span>
          )}
          {showBackToHome ? (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              <span>Home</span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#64748B]">
              <a href="#upload-section" className="transition-colors hover:text-[#0F172A]">
                Upload PDF
              </a>
              <a href="#how-it-works" className="transition-colors hover:text-[#0F172A]">
                How It Works
              </a>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
