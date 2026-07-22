'use client';

import { useRef, useState } from 'react';
import { Check, ChevronDown, Copy, FilePlus, Pencil, Trash2, X } from 'lucide-react';
import { useResumeStore } from '@/lib/store';

export default function ResumeSwitcher() {
  const resumes = useResumeStore((s) => s.resumes);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const switchResume = useResumeStore((s) => s.switchResume);
  const createResume = useResumeStore((s) => s.createResume);
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const renameResume = useResumeStore((s) => s.renameResume);
  const deleteResume = useResumeStore((s) => s.deleteResume);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const active = resumes.find((r) => r.id === activeResumeId);

  function startRename(id: string, currentName: string) {
    setEditingId(id);
    setEditName(currentName);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function commitRename() {
    if (editingId && editName.trim()) renameResume(editingId, editName.trim());
    setEditingId(null);
  }

  function handleDelete(id: string) {
    if (resumes.length === 1) return; // never delete the last one
    deleteResume(id);
  }

  return (
    <div className="relative border-b border-slate-200">
      {/* Trigger */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <span className="truncate max-w-[180px]">{active?.name ?? 'Resume'}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute top-full left-0 right-0 z-50 bg-white border border-slate-200 shadow-lg rounded-b-md max-h-72 overflow-y-auto">
          {resumes.map((r) => (
            <div
              key={r.id}
              className={`group flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${
                r.id === activeResumeId ? 'bg-blue-50' : ''
              }`}
            >
              {editingId === r.id ? (
                <input
                  ref={inputRef}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditingId(null); }}
                  className="flex-1 text-sm border border-blue-400 rounded px-1.5 py-0.5 focus:outline-none"
                />
              ) : (
                <button
                  className="flex-1 text-left truncate"
                  onClick={() => { switchResume(r.id); setOpen(false); }}
                >
                  {r.name}
                </button>
              )}

              {r.id === activeResumeId && editingId !== r.id && (
                <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              )}

              <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => startRename(r.id, r.name)}
                  className="p-2 -m-0.5 text-slate-400 hover:text-slate-600"
                  title="Rename"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  onClick={() => { duplicateResume(r.id); setOpen(false); }}
                  className="p-2 -m-0.5 text-slate-400 hover:text-slate-600"
                  title="Duplicate"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  disabled={resumes.length === 1}
                  className="p-2 -m-0.5 text-slate-400 hover:text-red-500 disabled:opacity-30"
                  title="Delete"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}

          {/* New resume */}
          <button
            onClick={() => { createResume(); setOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 border-t border-slate-100 transition-colors"
          >
            <FilePlus className="w-3.5 h-3.5" />
            New Resume
          </button>
        </div>
      )}
    </div>
  );
}
