'use client';

import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Info, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import ResumeSwitcher from '@/components/resume/ResumeSwitcher';
import {
  scoreBullet,
  scoreSummary,
  scoreResume,
  getScoreClasses,
  type TextScore,
} from '@/lib/ats';

// ── ATS inline badge ──────────────────────────────────────────────────────────
function AtsBadge({ text, scorer }: { text: string; scorer: (t: string) => TextScore }) {
  const [show, setShow] = useState(false);
  const result = useMemo(() => scorer(text), [text, scorer]);
  if (!text.trim()) return null;
  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border leading-none tabular-nums ${getScoreClasses(result.score)}`}
      >
        {result.score}
      </button>
      {show && result.tips.length > 0 && (
        <div className="absolute right-0 bottom-full mb-1.5 z-50 w-56 bg-white border border-slate-200 rounded-lg shadow-xl p-2.5 text-[11px] text-slate-600 space-y-1.5 pointer-events-none">
          <p className="font-semibold text-slate-700 flex items-center gap-1">
            <Info className="w-3 h-3" /> Tips to improve
          </p>
          {result.tips.map((tip, i) => (
            <p key={i} className="leading-snug">· {tip}</p>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Overall ATS score badge shown in the panel header ─────────────────────────
function AtsOverallBadge() {
  const resume = useResumeStore((s) => s.resume);
  const score = useMemo(() => scoreResume(resume), [resume]);
  return (
    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border leading-none tabular-nums ${getScoreClasses(score)}`}>
      ATS {score}
    </span>
  );
}

// ── Accordion wrapper ──────────────────────────────────────────────────────────
function Section({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-200">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        {title}
        {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

// ── Reusable field components ──────────────────────────────────────────────────
function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
      />
    </div>
  );
}

// ── Main EditorPanel ───────────────────────────────────────────────────────────
export default function EditorPanel() {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState('');
  const [logoError, setLogoError] = useState('');
  const {
    resume,
    updateField,
    updateContact,
    updateWorkExperience,
    addWorkExperience,
    removeWorkExperience,
    updateWorkBullet,
    addWorkBullet,
    removeWorkBullet,
    updateProject,
    addProject,
    removeProject,
    updateProjectBullet,
    addProjectBullet,
    removeProjectBullet,
    updateEducation,
    updateSkill,
    addSkill,
    removeSkill,
    resetResume,
  } = useResumeStore();

  return (
    <div className="flex flex-col h-full">
      <ResumeSwitcher />
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800">Edit Resume</span>
          <AtsOverallBadge />
        </div>
        <button
          onClick={() => {
            if (confirm('Reset to sample resume?')) resetResume();
          }}
          className="text-xs text-slate-400 hover:text-red-500 transition-colors"
        >
          Reset
        </button>
      </div>

      {/* ── Personal ── */}
      <Section title="Personal Info" defaultOpen>
        <Field
          label="Full Name"
          value={resume.name}
          onChange={(v) => updateField('name', v)}
          placeholder="JOHN DOE"
        />
        <Field
          label="Job Title"
          value={resume.title}
          onChange={(v) => updateField('title', v)}
          placeholder="Full Stack Developer"
        />
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Profile Photo</label>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              setPhotoError('');

              if (!file.type.startsWith('image/')) {
                setPhotoError('Please choose a JPG, PNG, or WebP image.');
                return;
              }
              if (file.size > 10 * 1024 * 1024) {
                setPhotoError('Please choose an image smaller than 10 MB.');
                return;
              }

              try {
                updateField('photo', await compressImage(file, 900, 1200, 0.84));
              } catch {
                setPhotoError('That image could not be processed. Please try another file.');
              }
            }}
          />
          <div className="flex items-center gap-3 rounded-md border border-slate-200 p-2.5">
            <div
              className="w-14 h-16 rounded-full bg-slate-100 border border-slate-200 bg-cover bg-center flex items-center justify-center text-sm font-bold text-slate-400 shrink-0"
              style={resume.photo ? { backgroundImage: `url(${resume.photo})` } : undefined}
              aria-label={resume.photo ? 'Uploaded profile photo preview' : 'No profile photo uploaded'}
            >
              {!resume.photo && resume.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 mb-2">Used by photo-enabled templates such as Executive.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="text-xs font-medium px-2.5 py-1.5 rounded border border-slate-300 text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
                >
                  {resume.photo ? 'Replace' : 'Upload photo'}
                </button>
                {resume.photo && (
                  <button
                    type="button"
                    onClick={() => { updateField('photo', undefined); setPhotoError(''); }}
                    className="text-xs font-medium px-2.5 py-1.5 rounded border border-slate-200 text-red-500 hover:border-red-300 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
          {photoError && <p className="mt-1.5 text-xs text-red-500">{photoError}</p>}
          {resume.photo && (
            <div className="mt-3 space-y-2.5 rounded-md bg-slate-50 border border-slate-200 p-2.5">
              <PhotoRangeControl
                label="Portrait size"
                value={resume.photoSize ?? 100}
                min={70}
                max={130}
                onChange={(value) => updateField('photoSize', value)}
              />
              <PhotoRangeControl
                label="Photo zoom"
                value={resume.photoZoom ?? 100}
                min={100}
                max={200}
                onChange={(value) => updateField('photoZoom', value)}
              />
              <PhotoRangeControl
                label="Crop left / right"
                value={resume.photoPositionX ?? 50}
                min={0}
                max={100}
                onChange={(value) => updateField('photoPositionX', value)}
              />
              <PhotoRangeControl
                label="Crop up / down"
                value={resume.photoPositionY ?? 50}
                min={0}
                max={100}
                onChange={(value) => updateField('photoPositionY', value)}
              />
              <p className="text-[10px] leading-relaxed text-slate-400">Used by Executive and Creative Grid. Zoom in first, then move the crop position to keep the important area visible.</p>
            </div>
          )}
        </div>
      </Section>

      {/* ── Contact ── */}
      <Section title="Contact">
        <Field
          label="Email"
          value={resume.contact.email}
          onChange={(v) => updateContact({ email: v })}
          placeholder="you@email.com"
          type="email"
        />
        <Field
          label="Phone"
          value={resume.contact.phone}
          onChange={(v) => updateContact({ phone: v })}
          placeholder="+1 234 567 8900"
        />
        <Field
          label="LinkedIn"
          value={resume.contact.linkedin}
          onChange={(v) => updateContact({ linkedin: v })}
          placeholder="https://linkedin.com/in/you"
        />
        <Field
          label="GitHub"
          value={resume.contact.github}
          onChange={(v) => updateContact({ github: v })}
          placeholder="https://github.com/you"
        />
        <Field
          label="Website"
          value={resume.contact.website ?? ''}
          onChange={(v) => updateContact({ website: v })}
          placeholder="https://yoursite.com"
        />
        <Field
          label="Location"
          value={resume.contact.location ?? ''}
          onChange={(v) => updateContact({ location: v })}
          placeholder="City, Country"
        />
      </Section>

      {/* ── Summary ── */}
      <Section title="Summary">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-500">Professional Summary</label>
            <AtsBadge text={resume.summary} scorer={scoreSummary} />
          </div>
          <textarea
            value={resume.summary}
            rows={5}
            onChange={(e) => updateField('summary', e.target.value)}
            placeholder="Write a concise summary of your experience and skills..."
            className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
          />
        </div>
      </Section>

      {/* ── Work Experience ── */}
      <Section title="Work Experience">
        {resume.workExperience.map((we, idx) => (
          <div key={we.id} className="border border-slate-200 rounded-md p-3 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-600">
                Experience {idx + 1}
              </span>
              <button
                onClick={() => removeWorkExperience(we.id)}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <Field
              label="Company"
              value={we.company}
              onChange={(v) => updateWorkExperience(we.id, { company: v })}
              placeholder="Company Name"
            />
            <Field
              label="Role / Title"
              value={we.role}
              onChange={(v) => updateWorkExperience(we.id, { role: v })}
              placeholder="Software Engineer"
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="Start Date"
                value={we.startDate}
                onChange={(v) => updateWorkExperience(we.id, { startDate: v })}
                placeholder="Jan 2022"
              />
              <Field
                label="End Date"
                value={we.endDate}
                onChange={(v) => updateWorkExperience(we.id, { endDate: v })}
                placeholder="Present"
              />
            </div>
            <Field
              label="Location"
              value={we.location}
              onChange={(v) => updateWorkExperience(we.id, { location: v })}
              placeholder="City, Country"
            />
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Bullets</label>
              <div className="space-y-1.5">
                {we.bullets.map((bullet, bi) => (
                  <div key={bi} className="flex gap-1.5 items-start">
                    <textarea
                      value={bullet}
                      rows={2}
                      onChange={(e) => updateWorkBullet(we.id, bi, e.target.value)}
                      placeholder="Describe an achievement..."
                      className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <div className="flex flex-col items-center gap-1 pt-0.5">
                      <AtsBadge text={bullet} scorer={scoreBullet} />
                      <button
                        onClick={() => removeWorkBullet(we.id, bi)}
                        className="text-slate-300 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => addWorkBullet(we.id)}
                className="mt-1.5 text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add bullet
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={addWorkExperience}
          className={cn(
            'w-full py-2 border-2 border-dashed border-slate-300 rounded-md text-sm text-slate-500',
            'hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-1'
          )}
        >
          <Plus className="w-4 h-4" /> Add Experience
        </button>
      </Section>

      {/* ── Projects ── */}
      <Section title="Projects">
        {resume.projects.map((proj, idx) => (
          <div key={proj.id} className="border border-slate-200 rounded-md p-3 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-600">Project {idx + 1}</span>
              <button
                onClick={() => removeProject(proj.id)}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <Field
              label="Project Name"
              value={proj.name}
              onChange={(v) => updateProject(proj.id, { name: v })}
              placeholder="Project Name"
            />
            <Field
              label="Link (optional)"
              value={proj.link ?? ''}
              onChange={(v) => updateProject(proj.id, { link: v })}
              placeholder="https://github.com/you/project"
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="Start Date"
                value={proj.startDate}
                onChange={(v) => updateProject(proj.id, { startDate: v })}
                placeholder="Jan 2024"
              />
              <Field
                label="End Date"
                value={proj.endDate}
                onChange={(v) => updateProject(proj.id, { endDate: v })}
                placeholder="Apr 2024"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Bullets</label>
              <div className="space-y-1.5">
                {proj.bullets.map((bullet, bi) => (
                  <div key={bi} className="flex gap-1.5 items-start">
                    <textarea
                      value={bullet}
                      rows={2}
                      onChange={(e) => updateProjectBullet(proj.id, bi, e.target.value)}
                      placeholder="Describe what you built..."
                      className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <div className="flex flex-col items-center gap-1 pt-0.5">
                      <AtsBadge text={bullet} scorer={scoreBullet} />
                      <button
                        onClick={() => removeProjectBullet(proj.id, bi)}
                        className="text-slate-300 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => addProjectBullet(proj.id)}
                className="mt-1.5 text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add bullet
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={addProject}
          className={cn(
            'w-full py-2 border-2 border-dashed border-slate-300 rounded-md text-sm text-slate-500',
            'hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-1'
          )}
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </Section>

      {/* ── Education ── */}
      <Section title="Education">
        {resume.education.map((edu) => (
          <div key={edu.id} className="space-y-2">
            <Field
              label="Institution"
              value={edu.institution}
              onChange={(v) => updateEducation(edu.id, { institution: v })}
              placeholder="University Name"
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="Degree"
                value={edu.degree}
                onChange={(v) => updateEducation(edu.id, { degree: v })}
                placeholder="BTech"
              />
              <Field
                label="Field"
                value={edu.field}
                onChange={(v) => updateEducation(edu.id, { field: v })}
                placeholder="Computer Science"
              />
            </div>
            <Field
              label="CGPA / GPA"
              value={edu.cgpa ?? ''}
              onChange={(v) => updateEducation(edu.id, { cgpa: v })}
              placeholder="8.5"
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="Start Year"
                value={edu.startDate ?? ''}
                onChange={(v) => updateEducation(edu.id, { startDate: v })}
                placeholder="2019"
              />
              <Field
                label="End Year"
                value={edu.endDate ?? ''}
                onChange={(v) => updateEducation(edu.id, { endDate: v })}
                placeholder="2023"
              />
            </div>
          </div>
        ))}
      </Section>

      {/* ── Skills ── */}
      <Section title="Skills">
        {resume.skills.map((skill) => (
          <div key={skill.id} className="flex gap-2 items-start">
            <div className="flex-1 space-y-1">
              <input
                type="text"
                value={skill.label}
                onChange={(e) => updateSkill(skill.id, { label: e.target.value })}
                placeholder="Category"
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400 font-semibold"
              />
              <input
                type="text"
                value={skill.value}
                onChange={(e) => updateSkill(skill.id, { value: e.target.value })}
                placeholder="skill1, skill2, skill3"
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <button
              onClick={() => removeSkill(skill.id)}
              className="text-slate-300 hover:text-red-400 transition-colors mt-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button
          onClick={addSkill}
          className={cn(
            'w-full py-2 border-2 border-dashed border-slate-300 rounded-md text-sm text-slate-500',
            'hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-1'
          )}
        >
          <Plus className="w-4 h-4" /> Add Skill Category
        </button>
      </Section>

      {/* ── Software logos ── */}
      <Section title="Software Logos">
        <p className="text-xs leading-relaxed text-slate-500">
          Upload logos for the Creative Grid template. Transparent PNG or WebP files work best.
        </p>
        {(resume.softwareLogos ?? []).map((software) => (
          <div key={software.id} className="flex items-center gap-2 rounded-md border border-slate-200 p-2">
            <div
              className="w-11 h-11 rounded-lg border border-slate-200 bg-slate-50 bg-contain bg-center bg-no-repeat shrink-0"
              style={software.image ? { backgroundImage: `url(${software.image})` } : undefined}
            />
            <div className="min-w-0 flex-1">
              <input
                value={software.name}
                onChange={(event) => updateField('softwareLogos', (resume.softwareLogos ?? []).map((item) => (
                  item.id === software.id ? { ...item, name: event.target.value } : item
                )))}
                placeholder="Software name"
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
              <label className="inline-block mt-1.5 text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                {software.image ? 'Replace logo' : 'Upload logo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (!file) return;
                    setLogoError('');
                    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
                      setLogoError('Each logo must be a JPG, PNG, or WebP image under 5 MB.');
                      return;
                    }
                    try {
                      const image = await compressImage(file, 256, 256, 0.9);
                      updateField('softwareLogos', (resume.softwareLogos ?? []).map((item) => (
                        item.id === software.id ? { ...item, image } : item
                      )));
                    } catch {
                      setLogoError('That logo could not be processed. Please try another file.');
                    }
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => updateField('softwareLogos', (resume.softwareLogos ?? []).filter((item) => item.id !== software.id))}
              className="p-1 text-slate-300 hover:text-red-500 transition-colors"
              title="Remove software logo"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => updateField('softwareLogos', [
            ...(resume.softwareLogos ?? []),
            { id: crypto.randomUUID(), name: '', image: '' },
          ])}
          className={cn(
            'w-full py-2 border-2 border-dashed border-slate-300 rounded-md text-sm text-slate-500',
            'hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-1'
          )}
        >
          <Plus className="w-4 h-4" /> Add Software
        </button>
        {logoError && <p className="text-xs text-red-500">{logoError}</p>}
      </Section>
    </div>
  );
}

/** Resize uploads before persisting them so images cannot exhaust localStorage. */
function compressImage(file: File, maxWidth: number, maxHeight: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Canvas is unavailable'));
          return;
        }
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function PhotoRangeControl({ label, value, min, max, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const step = 5;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-600">{label}</span>
        <span className="text-[10px] tabular-nums text-slate-400">{value}%</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label.toLowerCase()}`}
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={value <= min}
          className="w-6 h-6 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
        >
          −
        </button>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="min-w-0 flex-1 accent-blue-600"
        />
        <button
          type="button"
          aria-label={`Increase ${label.toLowerCase()}`}
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={value >= max}
          className="w-6 h-6 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}
