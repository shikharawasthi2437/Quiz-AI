import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'PDFQuiz AI — Turn Your PDFs Into Interactive Quizzes',
  description:
    'Upload your study PDF, customize question count, difficulty, and mode, and test your knowledge with AI-generated MCQs grounded strictly in your material.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#F8FAFC] text-[#0F172A] min-h-screen">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
