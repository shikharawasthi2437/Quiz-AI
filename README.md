# PDFQuiz AI

Turn your study PDFs into interactive multiple-choice quizzes powered by **Google Gemini AI**.

## Features

- **Real PDF Upload & Extraction** — Drag-and-drop or browse PDFs up to 10 MB with multi-page text extraction using PDF.js right in the browser. Detects empty, corrupted, password-protected, and scanned (image-only) PDFs.
- **Flexible Quiz Configuration** — Choose 5, 10, 15, 20, 30, 50, or a custom number of questions (1–50).
- **Four Difficulty Levels** — Easy, Medium, Hard, or Mixed (30% Easy / 40% Medium / 30% Hard).
- **Practice Mode** — Instant feedback after checking each answer, color-coded highlights, and 2–3 sentence explanations tailored to wrong choices.
- **Exam Mode** — Answers and explanations stay hidden until final submission, with full question navigation, changing answers, and Mark for Review.
- **Detailed Results & Review** — Score summary, percentage, time taken, correct/incorrect/unattempted counts, and filterable question-by-question review.
- **Secure Server-Side Gemini Integration** — API credentials never touch the browser. Strict JSON validation, deduplication, and long-document context balancing.

## Tech Stack

- **Next.js** (App Router, JavaScript)
- **React**
- **Tailwind CSS**
- **PDF.js (`pdfjs-dist`)**
- **Google Gemini API (`@google/genai`)**
- **Lucide React**
- **Vercel** (deployment)

## Getting Started Locally

### 1. Install Dependencies

```bash
npm install
```

> The `postinstall` script automatically copies `pdf.worker.min.mjs` into `public/` so PDF text extraction works offline and on Vercel without external CDNs.

### 2. Add Your Gemini API Key

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

3. Set your key inside `.env.local`:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   ```

   *(Optional)* Override the model with `GEMINI_MODEL=gemini-3.5-flash-lite`.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: PDFQuiz AI"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Import into Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in.
2. Import your GitHub repository.
3. Vercel automatically detects **Next.js**. Keep the default build command (`npm run build`).

### 3. Add `GEMINI_API_KEY` on Vercel

1. In your Vercel project, go to **Settings → Environment Variables**.
2. Add:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** your Gemini API key
   - **Environments:** Production, Preview, Development
3. Click **Save**, then trigger a **Redeploy** from the **Deployments** tab.

## Project Structure

```text
├── .env.example
├── next.config.mjs
├── package.json
├── vercel.json
└── src/
    ├── app/
    │   ├── api/generate-quiz/route.js   # Secure Gemini API route
    │   ├── globals.css                  # Design tokens & native element styles
    │   ├── layout.js                    # Root layout & typography
    │   └── page.js                      # Main app state & view orchestration
    ├── components/
    │   ├── ConfirmSubmitDialog.jsx      # Native <dialog> submission confirmation
    │   ├── DifficultyBadge.jsx
    │   ├── GeneratingState.jsx
    │   ├── Header.jsx
    │   ├── HowItWorks.jsx
    │   ├── PdfUploader.jsx              # Drag-and-drop PDF upload & extraction UI
    │   ├── QuizConfig.jsx               # Count, difficulty & mode selector
    │   ├── QuizInterface.jsx            # Practice & Exam mode quiz engine
    │   └── ResultsPage.jsx              # Score summary & filterable review
    └── lib/
        ├── constants.js
        ├── pdfExtractor.js              # Browser-side PDF.js extraction
        ├── quizValidator.js             # JSON parsing, validation & deduping
        └── textChunker.js               # Long-document sampling & chunking
```

## Notes

- **Maximum PDF size:** 10 MB.
- **OCR:** Not included in this MVP. Scanned/image-only PDFs display a clear error message.
- **No database/auth:** All PDF extraction and quiz state stay ephemeral in memory.
