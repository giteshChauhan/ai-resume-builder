'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useResumeStore } from '@/lib/store';
import { GapZone, type SharedGapProps } from '@/components/resume/GapZone';
import { TEMPLATES, getTemplate } from '@/components/templates';

/**
 * Scales the fixed-mm resume page down to fit any container narrower than
 * its natural width (phones, or a desktop window with a large editor/AI
 * pane). Never scales up past 100%. Print CSS resets the transform so PDF
 * export always uses true page size regardless of on-screen scale.
 */
function ScaledPage({ children }: { children: React.ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledSize, setScaledSize] = useState<{ width: number; height: number } | undefined>(undefined);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    function recompute() {
      if (!outer || !inner) return;
      const containerWidth = outer.clientWidth;
      const pageWidth = inner.scrollWidth;
      const pageHeight = inner.scrollHeight;
      if (!containerWidth || !pageWidth) return;
      const next = Math.min(1, containerWidth / pageWidth);
      setScale(next);
      // A CSS transform doesn't shrink the element's own layout box, so
      // without this the wrapper below would still reserve the page's full
      // unscaled width/height — overflowing its container and leaving
      // `mx-auto` nothing to center within.
      setScaledSize({ width: pageWidth * next, height: pageHeight * next });
    }

    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="w-full">
      <div
        className="resume-scale-wrapper mx-0 lg:mx-auto"
        style={{ width: scaledSize?.width, height: scaledSize?.height }}
      >
        <div
          ref={innerRef}
          className="resume-scale-inner"
          style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 'max-content' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export default function ResumePreview() {
  const resume = useResumeStore((s) => s.resume);
  const setPageBreaks = useResumeStore((s) => s.setPageBreaks);
  const updateField = useResumeStore((s) => s.updateField);
  const pageBreaks = resume.pageBreaks ?? [];
  const activeTemplateId = resume.templateId ?? 'classic';

  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const allGaps = useMemo(() => {
    const gaps: string[] = [];
    if (resume.workExperience.length > 0) {
      gaps.push('workExperience');
      resume.workExperience.slice(1).forEach((we) => gaps.push(we.id));
    }
    if (resume.projects.length > 0) {
      gaps.push('projects');
      resume.projects.slice(1).forEach((p) => gaps.push(p.id));
    }
    if (resume.education.length > 0) {
      gaps.push('education');
      resume.education.slice(1).forEach((e) => gaps.push(e.id));
    }
    if (resume.skills.length > 0) {
      gaps.push('skills');
    }
    return gaps;
  }, [resume]);

  function handleCountChange(delta: number) {
    const next = Math.max(0, Math.min(pageBreaks.length + delta, allGaps.length));
    if (next > pageBreaks.length) {
      const free = allGaps.filter((g) => !pageBreaks.includes(g));
      setPageBreaks([...pageBreaks, ...free.slice(0, next - pageBreaks.length)]);
    } else {
      const ordered = allGaps.filter((g) => pageBreaks.includes(g));
      setPageBreaks(ordered.slice(0, next));
    }
  }

  function handleDrop(target: string) {
    if (!dragging || dragging === target) { reset(); return; }
    setPageBreaks(pageBreaks.map((pb) => (pb === dragging ? target : pb)));
    reset();
  }

  function reset() { setDragging(null); setDragOver(null); }

  function breakStyle(key: string): React.CSSProperties {
    return pageBreaks.includes(key) ? { breakBefore: 'page', paddingTop: '15mm' } : {};
  }

  const gapProps: SharedGapProps = {
    pageBreaks, dragging, dragOver, setDragging, setDragOver, onDrop: handleDrop,
  };

  const TemplateComponent = getTemplate(activeTemplateId).component;

  return (
    <>
      {/* ── Template selector ── */}
      <div className="print:hidden w-full max-w-[210mm] mx-auto flex items-center gap-2 mb-2 flex-wrap">
        <span className="text-xs text-slate-500 font-medium mr-1">Template:</span>
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => updateField('templateId', t.id)}
            title={t.description}
            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
              t.id === activeTemplateId
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400 hover:text-blue-600'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* ── Page-break counter ── */}
      <div className="print:hidden w-full max-w-[210mm] mx-auto flex items-center justify-end gap-2 mb-2 select-none">
        <span className="text-xs text-slate-500 font-medium">Page breaks:</span>
        <button
          onClick={() => handleCountChange(-1)}
          disabled={pageBreaks.length === 0}
          className="w-6 h-6 rounded border border-slate-200 text-slate-600 text-base leading-none hover:bg-slate-100 disabled:opacity-30 transition-colors"
        >
          −
        </button>
        <span className="w-5 text-center text-sm font-semibold text-slate-700">
          {pageBreaks.length}
        </span>
        <button
          onClick={() => handleCountChange(1)}
          disabled={pageBreaks.length >= allGaps.length}
          className="w-6 h-6 rounded border border-slate-200 text-slate-600 text-base leading-none hover:bg-slate-100 disabled:opacity-30 transition-colors"
        >
          +
        </button>
      </div>

      {/* ── Active template (scaled to fit on narrow viewports) ── */}
      <ScaledPage>
        <TemplateComponent
          resume={resume}
          breakStyle={breakStyle}
          GapZone={GapZone}
          gapProps={gapProps}
        />
      </ScaledPage>
    </>
  );
}
