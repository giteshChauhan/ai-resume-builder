'use client';

/** Props shared across all usages of GapZone (state managed by ResumePreview). */
export interface SharedGapProps {
  pageBreaks: string[];
  dragging: string | null;
  dragOver: string | null;
  setDragging: (s: string | null) => void;
  setDragOver: (s: string | null) => void;
  onDrop: (s: string) => void;
}

export interface GapZoneProps extends SharedGapProps {
  /** The section key or item ID this gap sits above. */
  section: string;
}

/**
 * An interactive drag-and-drop zone rendered between resume sections / items.
 * Hidden when printing. Only visible when at least one page break is active.
 */
export function GapZone({
  section,
  pageBreaks,
  dragging,
  dragOver,
  setDragging,
  setDragOver,
  onDrop,
}: GapZoneProps) {
  if (pageBreaks.length === 0) return null;

  const hasBreak = pageBreaks.includes(section);
  const isDraggingThis = dragging === section;
  const isDropTarget = !!dragging && !isDraggingThis;
  const isOver = dragOver === section;

  return (
    <div
      className={`print:hidden flex items-center gap-2 my-1 select-none transition-all ${
        hasBreak ? 'cursor-grab active:cursor-grabbing' : ''
      } ${isDropTarget && !hasBreak ? 'cursor-copy' : ''}`}
      draggable={hasBreak}
      onDragStart={(e) => {
        if (!hasBreak) { e.preventDefault(); return; }
        e.dataTransfer.effectAllowed = 'move';
        setDragging(section);
      }}
      onDragEnd={() => { setDragging(null); setDragOver(null); }}
      onDragOver={(e) => {
        if (!isDropTarget) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOver(section);
      }}
      onDragLeave={() => { if (dragOver === section) setDragOver(null); }}
      onDrop={(e) => { e.preventDefault(); onDrop(section); }}
    >
      <div className={`flex-1 border-t-2 border-dashed transition-colors ${
        hasBreak
          ? (isDraggingThis ? 'border-blue-200' : 'border-blue-400')
          : isOver ? 'border-blue-400' : 'border-slate-200'
      }`} />

      {hasBreak ? (
        <span className={`text-xs px-2 py-0.5 rounded-full border flex items-center gap-1.5 whitespace-nowrap transition-opacity ${
          isDraggingThis
            ? 'opacity-40 bg-blue-50 border-blue-300 text-blue-400'
            : 'bg-blue-50 border-blue-400 text-blue-600'
        }`}>
          <span className="text-slate-400 text-sm leading-none">⠿</span>
          ✂ page break
        </span>
      ) : isDropTarget ? (
        <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap transition-colors ${
          isOver
            ? 'bg-blue-50 border-blue-400 text-blue-600'
            : 'bg-white border-slate-200 text-slate-300'
        }`}>
          {isOver ? '✓ drop here' : 'drop here'}
        </span>
      ) : (
        <span className="text-xs text-slate-200 whitespace-nowrap">·</span>
      )}

      <div className={`flex-1 border-t-2 border-dashed transition-colors ${
        hasBreak
          ? (isDraggingThis ? 'border-blue-200' : 'border-blue-400')
          : isOver ? 'border-blue-400' : 'border-slate-200'
      }`} />
    </div>
  );
}
