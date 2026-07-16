"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  ExternalLink,
  FileJson,
  Trash2,
  Upload,
} from "lucide-react";
import { useResumeStore } from "@/lib/store";
import { ResumeEntry } from "@/lib/types";
import localFont from "next/font/local";

// Dynamically import to avoid SSR issues with Zustand window access
const EditorPanel = dynamic(() => import("@/components/editor/EditorPanel"), {
  ssr: false,
});
const ResumePreview = dynamic(
  () => import("@/components/resume/ResumePreview"),
  { ssr: false },
);
const AIAssistant = dynamic(() => import("@/components/ai/AIAssistant"), {
  ssr: false,
});

const caveat = localFont({
  src: '../public/fonts/Caveat-Variable.ttf',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
});

// ── Drag-handle between two panels ────────────────────────────────────────────
function ResizeHandle({ onDrag }: { onDrag: (dx: number) => void }) {
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      lastX.current = e.clientX;
      e.preventDefault();

      const onMove = (ev: MouseEvent) => {
        if (!dragging.current) return;
        onDrag(ev.clientX - lastX.current);
        lastX.current = ev.clientX;
      };
      const onUp = () => {
        dragging.current = false;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [onDrag],
  );

  return (
    <div
      onMouseDown={onMouseDown}
      className="w-1.5 shrink-0 cursor-col-resize bg-slate-200 hover:bg-blue-400 active:bg-blue-500 transition-colors z-10 print:hidden"
    />
  );
}

// ── Export / Import dropdown ───────────────────────────────────────────────────
function ExportMenu() {
  const [open, setOpen] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const saveCurrentResume = useResumeStore((s) => s.saveCurrentResume);
  const resumes = useResumeStore((s) => s.resumes);
  const importResumes = useResumeStore((s) => s.importResumes);
  const clearAll = useResumeStore((s) => s.clearAll);

  function exportPDF() {
    setOpen(false);
    window.print();
  }

  function exportAllJSON() {
    saveCurrentResume();
    const data = JSON.stringify(resumes, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resumes.json";
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string) as ResumeEntry[];
        if (!Array.isArray(parsed)) throw new Error("Invalid format");
        importResumes(parsed);
      } catch {
        alert("Invalid JSON file. Please export resumes from this app first.");
      }
    };
    reader.readAsText(file);
    // reset so same file can be imported again
    e.target.value = "";
    setOpen(false);
  }

  function handleClearAll() {
    setOpen(false);
    if (
      !confirm(
        "Delete all resumes and reset to default? This cannot be undone.",
      )
    )
      return;
    clearAll();
    localStorage.removeItem("ai-resume-builder-store");
    location.reload();
  }

  return (
    <div className="relative print:hidden">
      {/* Hidden file input */}
      <input
        ref={importRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImport}
      />

      {/* Split button */}
      <div className="flex items-stretch">
        <button
          onClick={exportPDF}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-l-md hover:bg-blue-700 transition-colors font-medium"
        >
          <Download className="w-3.5 h-3.5" />
          Export PDF
        </button>
        <button
          onClick={() => setOpen((o) => !o)}
          className="px-2 py-1.5 text-sm bg-blue-600 text-white border-l border-blue-500 rounded-r-md hover:bg-blue-700 transition-colors"
          aria-label="More export options"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-slate-200 shadow-lg rounded-md w-52 py-1 text-sm">
            <button
              onClick={exportPDF}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 transition-colors font-medium"
            >
              <Download className="w-4 h-4 text-blue-500" />
              Export PDF
            </button>
            <button
              onClick={exportAllJSON}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 transition-colors"
            >
              <FileJson className="w-4 h-4 text-slate-500" />
              Export All (JSON)
            </button>
            <button
              onClick={() => {
                setOpen(false);
                importRef.current?.click();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 transition-colors"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              Import JSON
            </button>
            <div className="border-t border-slate-100 my-1" />
            <button
              onClick={handleClearAll}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-red-50 text-red-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear All Data
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
const LEFT_MIN = 200;
const LEFT_MAX = 520;
const RIGHT_MIN = 240;
const RIGHT_MAX = 480;

export default function Home() {
  const [leftW, setLeftW] = useState(288); // default w-72 = 288px
  const [rightW, setRightW] = useState(320); // default w-80 = 320px

  const onDragLeft = useCallback((dx: number) => {
    setLeftW((w) => Math.min(LEFT_MAX, Math.max(LEFT_MIN, w + dx)));
  }, []);

  const onDragRight = useCallback((dx: number) => {
    setRightW((w) => Math.min(RIGHT_MAX, Math.max(RIGHT_MIN, w - dx)));
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100">
      {/* ── Top Bar ── */}
      <header className=" bg-white border-b border-slate-200 px-5 py-2.5 flex items-center justify-between shrink-0 z-10 shadow-sm print:hidden">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="Logo" className="h-15 w-auto" />
          <div className="flex flex-col leading-none text-[#292d2f]">
            <span className='app-chrome' style={{fontSize: '11pt', fontWeight: 600}}>
              RESUME BUILDER
            </span>
            <span className="text-[8px] font-medium tracking-tight app-chrome text-neutral-600 sm:text-[9px]">
              AI-Powered <span className="mx-0.5">•</span> Open Source
            </span>
          </div>
        </div>
        <div className="app-chrome flex items-center gap-2">
          <Link
            href="/legal"
            className="px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            Legal
          </Link>
          <a
            href="https://github.com/giteshChauhan/ai-resume-builder"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            GitHub
          </a>
          <ExportMenu />
        </div>
      </header>

      {/* ── Three-column layout ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Editor */}
        <aside
          style={{ width: leftW }}
          className="app-chrome shrink-0 bg-white border-r border-slate-200 overflow-y-auto"
        >
          <EditorPanel />
        </aside>

        <ResizeHandle onDrag={onDragLeft} />

        {/* Center: Resume Preview */}
        <main className="flex-1 overflow-auto bg-slate-200 py-8 px-6">
          <div id="resume-print-wrapper">
            <ResumePreview />
          </div>
        </main>

        <ResizeHandle onDrag={onDragRight} />

        {/* Right: AI Assistant */}
        <aside
          style={{ width: rightW }}
          className="app-chrome shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden"
        >
          <AIAssistant />
        </aside>
      </div>
    </div>
  );
}
