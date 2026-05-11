'use client';

import dynamic from 'next/dynamic';
import { FileText, ExternalLink } from 'lucide-react';

// Dynamically import to avoid SSR issues with Zustand window access
const EditorPanel = dynamic(() => import('@/components/editor/EditorPanel'), { ssr: false });
const ResumePreview = dynamic(() => import('@/components/resume/ResumePreview'), { ssr: false });
const AIAssistant = dynamic(() => import('@/components/ai/AIAssistant'), { ssr: false });

export default function Home() {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100">
      {/* ── Top Bar ── */}
      <header className="bg-white border-b border-slate-200 px-5 py-2.5 flex items-center justify-between shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-blue-600" />
          <span className="text-base font-bold text-slate-800 tracking-tight">Resume Builder</span>
          <span className="text-xs text-slate-400 border border-slate-200 rounded-full px-2 py-0.5 font-medium">
            open source
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/giteshChauhan/ai-resume-builder"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            GitHub
          </a>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Export PDF
          </button>
        </div>
      </header>

      {/* ── Three-column layout ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Editor */}
        <aside className="w-72 shrink-0 bg-white border-r border-slate-200 overflow-y-auto">
          <EditorPanel />
        </aside>

        {/* Center: Resume Preview */}
        <main className="flex-1 overflow-auto bg-slate-200 py-8 px-6">
          <div id="resume-print-wrapper">
            <ResumePreview />
          </div>
        </main>

        {/* Right: AI Assistant */}
        <aside className="w-80 shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
          <AIAssistant />
        </aside>
      </div>
    </div>
  );
}



