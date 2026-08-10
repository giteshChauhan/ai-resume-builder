"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import {
  Bot,
  ChevronDown,
  Download,
  ExternalLink,
  FileJson,
  FileText,
  Menu,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { useResumeStore } from "@/lib/store";
import { ResumeEntry } from "@/lib/types";
import localFont from "next/font/local";
import InstallPrompt from "@/components/pwa/InstallPrompt";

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

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeIsDesktop(onChange: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
function getIsDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}
function getIsDesktopServerSnapshot() {
  return false;
}

/** True at `lg` (1024px) and up — the only place `window`/pixel widths are read. */
function useIsDesktop() {
  return useSyncExternalStore(subscribeIsDesktop, getIsDesktopSnapshot, getIsDesktopServerSnapshot);
}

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
function ExportMenu({ onBeforePrint }: { onBeforePrint?: () => void }) {
  const [open, setOpen] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const saveCurrentResume = useResumeStore((s) => s.saveCurrentResume);
  const resumes = useResumeStore((s) => s.resumes);
  const importResumes = useResumeStore((s) => s.importResumes);
  const clearAll = useResumeStore((s) => s.clearAll);

  function exportPDF() {
    setOpen(false);
    // On mobile only one panel is mounted-visible at a time; make sure the
    // resume preview is the visible one before the print dialog captures it.
    onBeforePrint?.();
    requestAnimationFrame(() => window.print());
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
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-sm bg-blue-600 text-white rounded-l-md hover:bg-blue-700 transition-colors font-medium"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export PDF</span>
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

// ── Mobile "more" menu (Legal / GitHub / Cognifix) ─────────────────────────────
function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="p-2 text-slate-500 hover:text-slate-700 border border-slate-200 rounded-md"
        aria-label="More"
      >
        <Menu className="w-4 h-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-slate-200 shadow-lg rounded-md w-52 py-1 text-sm">
            <Link
              href="/legal"
              className="block px-3 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
              onClick={() => setOpen(false)}
            >
              Legal
            </Link>
            <a
              href="https://github.com/giteshChauhan/ai-resume-builder"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              GitHub
            </a>
            <div className="border-t border-slate-100 my-1 md:hidden" />
            <a
              href="https://cognifixlabs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center md:hidden gap-2 px-3 py-2 hover:bg-slate-50 transition-colors"
            >
              <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold bg-black rounded-full">
                <span className="text-white">Cognifix</span>
                <span className="text-blue-400">Labs</span>
              </span>
            </a>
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

type MobilePanel = "editor" | "preview" | "ai";

const MOBILE_TABS: { id: MobilePanel; label: string; icon: typeof Pencil }[] = [
  { id: "editor", label: "Edit", icon: Pencil },
  { id: "preview", label: "Preview", icon: FileText },
  { id: "ai", label: "AI", icon: Bot },
];

export default function Home() {
  const isDesktop = useIsDesktop();
  const [leftW, setLeftW] = useState(288); // default w-72 = 288px
  const [rightW, setRightW] = useState(320); // default w-80 = 320px
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("editor");

  const onDragLeft = useCallback((dx: number) => {
    setLeftW((w) => Math.min(LEFT_MAX, Math.max(LEFT_MIN, w + dx)));
  }, []);

  const onDragRight = useCallback((dx: number) => {
    setRightW((w) => Math.min(RIGHT_MAX, Math.max(RIGHT_MIN, w - dx)));
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100">
      {/* ── Top Bar ── */}
      <header className="app-chrome bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 flex items-center justify-between shrink-0 z-20 shadow-sm print:hidden">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <img src="/logo.png" alt="Logo" className="h-9 sm:h-10 w-auto shrink-0" />
          <div className="flex flex-col leading-none text-[#292d2f] min-w-0">
            <span className='app-chrome truncate' style={{fontSize: '11pt', fontWeight: 600}}>
              RESUME BUILDER
            </span>
            <span className="text-[8px] font-medium tracking-tight app-chrome text-neutral-600 sm:text-[9px] truncate">
              AI-Powered <span className="mx-0.5">•</span> Open Source
            </span>
          </div>
                   <a
            href="https://cognifixlabs.com"
            target="_blank"
            rel="noopener noreferrer"
            title="Built by Cognifix Labs"
            className="hidden md:flex items-center px-3 py-1.5 text-xs font-semibold bg-black rounded-full hover:bg-slate-800 transition-colors"
          >
            <span className="text-white">Cognifix</span>
            <span className="text-blue-400">Labs</span>
          </a>
        </div>
        <div className="app-chrome flex items-center gap-1.5 sm:gap-2 shrink-0">

          <InstallPrompt />

          <ExportMenu onBeforePrint={() => setMobilePanel("preview")} />

          <MobileMenu />
        </div>
      </header>

      {/* ── Panels: 3-pane on desktop (lg+), single active tab on mobile ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <aside
          style={isDesktop ? { width: leftW } : undefined}
          className={`app-chrome bg-white overflow-y-auto lg:border-r lg:border-slate-200 ${
            isDesktop ? "shrink-0" : "flex-1"
          } ${!isDesktop && mobilePanel !== "editor" ? "hidden" : ""}`}
        >
          <EditorPanel />
        </aside>

        {isDesktop && <ResizeHandle onDrag={onDragLeft} />}

        {/* Resume Preview */}
        <main
          className={`flex-1 overflow-auto bg-slate-200 py-4 px-3 sm:py-8 sm:px-6 ${
            !isDesktop && mobilePanel !== "preview" ? "hidden" : ""
          }`}
        >
          <div id="resume-print-wrapper">
            <ResumePreview />
          </div>
        </main>

        {isDesktop && <ResizeHandle onDrag={onDragRight} />}

        {/* AI Assistant */}
        <aside
          style={isDesktop ? { width: rightW } : undefined}
          className={`app-chrome bg-white flex flex-col overflow-hidden lg:border-l lg:border-slate-200 ${
            isDesktop ? "shrink-0" : "flex-1"
          } ${!isDesktop && mobilePanel !== "ai" ? "hidden" : ""}`}
        >
          <AIAssistant />
        </aside>
      </div>

      {/* ── Mobile bottom tab bar ── */}
      {!isDesktop && (
        <nav
          className="print:hidden shrink-0 flex border-t border-slate-200 bg-white"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          {MOBILE_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setMobilePanel(id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
                mobilePanel === id ? "text-brand-navy" : "text-slate-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
