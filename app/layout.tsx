import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Resume Builder – AI-Powered',
  description:
    'Open-source resume builder with AI assistance from OpenAI, Gemini, Anthropic, HuggingFace, or Ollama.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full">{children}</body>
    </html>
  );
}
