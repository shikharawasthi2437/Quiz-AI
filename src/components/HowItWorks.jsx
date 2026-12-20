'use client';

import { UploadCloud, SlidersHorizontal, Sparkles, CheckCircle2 } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Upload Your PDF',
    description:
      'Drop any text-based study PDF up to 10 MB. Text is extracted securely right inside your browser.',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Customize Your Quiz',
    description:
      'Choose 5 to 50 questions, set Easy, Medium, Hard, or Mixed difficulty, and pick Practice or Exam Mode.',
    icon: SlidersHorizontal,
  },
  {
    step: '03',
    title: 'Generate with Gemini AI',
    description:
      'Google Gemini creates unambiguous MCQs and explanations strictly grounded in your uploaded PDF.',
    icon: Sparkles,
  },
  {
    step: '04',
    title: 'Practice & Review',
    description:
      'Attempt the quiz, get clear wrong-answer explanations, inspect your score, and review every question.',
    icon: CheckCircle2,
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-14 sm:py-16">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          Simple Workflow
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          How PDFQuiz AI Works
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#64748B] sm:text-base">
          Go from lecture slides or textbook chapters to a targeted practice quiz in four simple steps.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs transition-shadow hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[#94A3B8]">{item.step}</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#0F172A]">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
