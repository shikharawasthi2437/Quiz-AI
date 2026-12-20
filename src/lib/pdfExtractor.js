import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_LABEL, MIN_EXTRACTED_CHARS } from './constants';
import { cleanExtractedText } from './textChunker';

/**
 * Validates that a File object is a PDF within the maximum size limit.
 */
export function validatePdfFile(file) {
  if (!file) {
    return 'Please select a PDF file to upload.';
  }

  const isPdfMime = file.type === 'application/pdf';
  const isPdfExt = file.name?.toLowerCase().endsWith('.pdf');

  if (!isPdfMime && !isPdfExt) {
    return 'Invalid file type. Please upload a PDF file (.pdf).';
  }

  if (file.size === 0) {
    return 'This PDF file appears to be empty (0 bytes).';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File size exceeds the ${MAX_FILE_SIZE_LABEL} limit. Please upload a smaller PDF.`;
  }

  return null;
}

/**
 * Extracts text from all pages of a PDF file using PDF.js in the browser.
 * Handles corrupted, password-protected, empty, and scanned (image-only) PDFs.
 */
export async function extractTextFromPdf(file, onProgress) {
  const validationError = validatePdfFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  let arrayBuffer;
  try {
    arrayBuffer = await file.arrayBuffer();
  } catch {
    throw new Error('Could not read the uploaded file. Please try uploading it again.');
  }

  // Dynamically load pdfjs-dist only in the browser
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  let pdf;
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
    });
    pdf = await loadingTask.promise;
  } catch (err) {
    const message = String(err?.message || '').toLowerCase();
    const name = String(err?.name || '');
    if (name === 'PasswordException' || message.includes('password')) {
      throw new Error('This PDF is password-protected. Please remove the password and upload it again.');
    }
    if (name === 'InvalidPDFException' || message.includes('invalid pdf') || message.includes('corrupt')) {
      throw new Error('This PDF appears to be corrupted or invalid. Please try a different file.');
    }
    throw new Error('Failed to open the PDF document. Please make sure the file is not corrupted.');
  }

  const totalPages = pdf.numPages;
  if (!totalPages || totalPages < 1) {
    throw new Error('This PDF contains no pages.');
  }

  const pageTexts = [];

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    try {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const strings = [];
      let lastY = null;

      for (const item of textContent.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
          strings.push('\n');
        }
        strings.push(item.str);
        if (item.hasEOL) {
          strings.push('\n');
        }
        lastY = y;
      }

      const pageText = strings.join(' ').replace(/\s+\n/g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
      if (pageText.length > 0) {
        pageTexts.push(`--- Page ${pageNum} ---\n${pageText}`);
      }
    } catch {
      // Skip unreadable individual page while continuing extraction
    }

    if (typeof onProgress === 'function') {
      onProgress(Math.round((pageNum / totalPages) * 100), pageNum, totalPages);
    }
  }

  const fullText = cleanExtractedText(pageTexts.join('\n\n'));
  const textWithoutMarkers = fullText.replace(/--- Page \d+ ---/g, '').trim();

  if (textWithoutMarkers.length < MIN_EXTRACTED_CHARS) {
    throw new Error(
      'No readable text could be extracted from this PDF. It appears to be a scanned or image-only document. Please upload a text-based PDF (OCR is not supported in this version).'
    );
  }

  const wordCount = textWithoutMarkers.split(/\s+/).filter(Boolean).length;

  return {
    text: fullText,
    pageCount: totalPages,
    wordCount,
    charCount: textWithoutMarkers.length,
  };
}
