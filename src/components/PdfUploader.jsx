'use client';

import { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { MAX_FILE_SIZE_LABEL, formatFileSize } from '@/lib/constants';
import { extractTextFromPdf, validatePdfFile } from '@/lib/pdfExtractor';

export default function PdfUploader({ pdfData, onPdfReady, onPdfRemove, disabled = false }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, page: 0, total: 0 });
  const [error, setError] = useState('');

  async function processFile(file) {
    setError('');

    const validationError = validatePdfFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsExtracting(true);
    setProgress({ percent: 0, page: 0, total: 0 });

    try {
      const extracted = await extractTextFromPdf(file, (percent, page, total) => {
        setProgress({ percent, page, total });
      });

      onPdfReady({
        fileName: file.name,
        fileSize: file.size,
        text: extracted.text,
        pageCount: extracted.pageCount,
        wordCount: extracted.wordCount,
        charCount: extracted.charCount,
      });
    } catch (err) {
      setError(err?.message || 'Failed to read this PDF file. Please try another file.');
      onPdfRemove();
    } finally {
      setIsExtracting(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isExtracting) setIsDragging(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled || isExtracting) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  }

  function openFilePicker() {
    if (disabled || isExtracting) return;
    inputRef.current?.click();
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 shadow-xs">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">1. Upload Study PDF</h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            PDF files only · Max {MAX_FILE_SIZE_LABEL} · Text-based PDFs (no OCR)
          </p>
        </div>
        {pdfData && !isExtracting && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#15803D]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Ready
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload PDF file"
        disabled={disabled || isExtracting}
      />

      {isExtracting ? (
        <div
          className="rounded-xl border border-dashed border-[#2563EB]/40 bg-[#EFF6FF]/60 px-6 py-10 text-center"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#2563EB]" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#0F172A]">
            Extracting text from your PDF...
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {progress.total > 0
              ? `Reading page ${progress.page} of ${progress.total} (${progress.percent}%)`
              : 'Preparing PDF document...'}
          </p>
          <div className="mx-auto mt-4 max-w-xs">
            <progress
              className="quiz-progress"
              value={progress.percent}
              max={100}
              aria-label="PDF text extraction progress"
            />
          </div>
        </div>
      ) : pdfData ? (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FFFFFF] border border-[#BBF7D0] text-[#16A34A]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0F172A]" title={pdfData.fileName}>
                  {pdfData.fileName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                  <span>{formatFileSize(pdfData.fileSize)}</span>
                  <span>•</span>
                  <span>
                    {pdfData.pageCount} {pdfData.pageCount === 1 ? 'page' : 'pages'}
                  </span>
                  <span>•</span>
                  <span>{pdfData.wordCount.toLocaleString()} words extracted</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                Replace
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  onPdfRemove();
                }}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2] disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={openFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Drag and drop a PDF file or press Enter to browse files"
          className={`group flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
            isDragging
              ? 'border-[#2563EB] bg-[#EFF6FF]'
              : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#2563EB] hover:bg-[#EFF6FF]/40'
          }`}
        >
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
              isDragging
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#FFFFFF] text-[#2563EB] border border-[#E2E8F0] group-hover:border-[#BFDBFE]'
            }`}
          >
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-semibold text-[#0F172A]">
            Drag and drop your PDF here
          </p>
          <p className="mt-1 text-xs text-[#64748B]">or click to select a file from your device</p>
          <span className="mt-4 inline-flex items-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors group-hover:bg-[#1D4ED8]">
            Browse Files
          </span>
        </div>
      )}

      {error && (
        <div
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <p className="leading-snug">{error}</p>
        </div>
      )}
    </div>
  );
}
