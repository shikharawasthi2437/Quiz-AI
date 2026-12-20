'use client';

import { useRef, useState } from 'react';
import { ShieldCheck, Zap, Target } from 'lucide-react';
import Header from '@/components/Header';
import PdfUploader from '@/components/PdfUploader';
import QuizConfig from '@/components/QuizConfig';
import HowItWorks from '@/components/HowItWorks';
import GeneratingState from '@/components/GeneratingState';
import QuizInterface from '@/components/QuizInterface';
import ResultsPage from '@/components/ResultsPage';

export default function HomePage() {
  // Views: 'home' | 'generating' | 'quiz' | 'results'
  const [view, setView] = useState('home');

  // Upload & config state
  const [pdfData, setPdfData] = useState(null);
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState('mixed');
  const [mode, setMode] = useState('practice');
  const [generateError, setGenerateError] = useState('');

  // Active quiz state
  const [questions, setQuestions] = useState([]);
  const [generationNote, setGenerationNote] = useState(null);
  const [answers, setAnswers] = useState({});
  const [checkedMap, setCheckedMap] = useState({});
  const [markedSet, setMarkedSet] = useState(() => new Set());
  const [startedAt, setStartedAt] = useState(0);
  const [timeTakenSeconds, setTimeTakenSeconds] = useState(0);

  // Prevent duplicate simultaneous API requests
  const isGeneratingRef = useRef(false);

  async function handleGenerateQuiz() {
    if (!pdfData?.text || isGeneratingRef.current) return;

    isGeneratingRef.current = true;
    setGenerateError('');
    setView('generating');

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: pdfData.text,
          questionCount,
          difficulty,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.error || 'Failed to generate quiz questions. Please try again.'
        );
      }

      if (!Array.isArray(data?.questions) || data.questions.length === 0) {
        throw new Error('No valid questions were returned. Please try again.');
      }

      setQuestions(data.questions);
      setGenerationNote(data.note || null);
      setAnswers({});
      setCheckedMap({});
      setMarkedSet(new Set());
      setStartedAt(Date.now());
      setTimeTakenSeconds(0);
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGenerateError(err?.message || 'Something went wrong while generating the quiz.');
      setView('home');
    } finally {
      isGeneratingRef.current = false;
    }
  }

  function handleSelectAnswer(questionId, optionIndex) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleCheckAnswer(questionId) {
    setCheckedMap((prev) => ({ ...prev, [questionId]: true }));
  }

  function handleToggleMark(questionId) {
    setMarkedSet((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  }

  function handleSubmitQuiz() {
    const elapsed = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
    setTimeTakenSeconds(elapsed);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRetakeQuiz() {
    setAnswers({});
    setCheckedMap({});
    setMarkedSet(new Set());
    setStartedAt(Date.now());
    setTimeTakenSeconds(0);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleGoHome() {
    setView('home');
    setGenerateError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Header
        showBackToHome={view === 'quiz' || view === 'results'}
        onGoHome={handleGoHome}
        badge={
          view === 'quiz'
            ? `${questions.length} Questions · ${mode === 'practice' ? 'Practice Mode' : 'Exam Mode'}`
            : undefined
        }
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {view === 'home' && (
          <>
            {/* Hero */}
            <section className="mx-auto max-w-3xl text-center mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#1D4ED8]">
                Powered by Google Gemini AI
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
                Turn Your PDFs Into Interactive Quizzes
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
                Upload your study material, customize your quiz and test your knowledge with AI.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  Strictly grounded in your PDF
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  Practice &amp; Exam modes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Target className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  Detailed wrong-answer explanations
                </span>
              </div>
            </section>

            {/* Upload + Config Workspace */}
            <section
              id="upload-section"
              className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start"
            >
              <PdfUploader
                pdfData={pdfData}
                onPdfReady={(data) => {
                  setPdfData(data);
                  setGenerateError('');
                }}
                onPdfRemove={() => {
                  setPdfData(null);
                  setGenerateError('');
                }}
              />

              <QuizConfig
                questionCount={questionCount}
                onQuestionCountChange={setQuestionCount}
                difficulty={difficulty}
                onDifficultyChange={setDifficulty}
                mode={mode}
                onModeChange={setMode}
                canGenerate={Boolean(pdfData?.text)}
                isGenerating={false}
                onGenerate={handleGenerateQuiz}
                errorMessage={generateError}
              />
            </section>

            {/* How It Works */}
            <HowItWorks />
          </>
        )}

        {view === 'generating' && (
          <div className="py-12">
            <GeneratingState
              fileName={pdfData?.fileName || 'your PDF'}
              questionCount={questionCount}
              difficulty={difficulty}
              mode={mode}
            />
          </div>
        )}

        {view === 'quiz' && questions.length > 0 && (
          <QuizInterface
            questions={questions}
            mode={mode}
            answers={answers}
            checkedMap={checkedMap}
            markedSet={markedSet}
            startedAt={startedAt}
            generationNote={generationNote}
            onSelectAnswer={handleSelectAnswer}
            onCheckAnswer={handleCheckAnswer}
            onToggleMark={handleToggleMark}
            onSubmitQuiz={handleSubmitQuiz}
          />
        )}

        {view === 'results' && (
          <ResultsPage
            questions={questions}
            answers={answers}
            timeTakenSeconds={timeTakenSeconds}
            fileName={pdfData?.fileName}
            mode={mode}
            onRetake={handleRetakeQuiz}
            onBackHome={handleGoHome}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#64748B] sm:flex-row sm:px-6">
          <p className="font-medium text-[#0F172A]">PDFQuiz AI</p>
          <p>
            Questions are generated strictly from your uploaded PDF using Google Gemini AI. No files are stored permanently.
          </p>
        </div>
      </footer>
    </div>
  );
}
