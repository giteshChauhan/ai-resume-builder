'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';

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
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-800">Edit Resume</span>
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
        <TextareaField
          label="Professional Summary"
          value={resume.summary}
          rows={5}
          onChange={(v) => updateField('summary', v)}
          placeholder="Write a concise summary of your experience and skills..."
        />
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
                  <div key={bi} className="flex gap-1.5">
                    <textarea
                      value={bullet}
                      rows={2}
                      onChange={(e) => updateWorkBullet(we.id, bi, e.target.value)}
                      placeholder="Describe an achievement..."
                      className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <button
                      onClick={() => removeWorkBullet(we.id, bi)}
                      className="text-slate-300 hover:text-red-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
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
                  <div key={bi} className="flex gap-1.5">
                    <textarea
                      value={bullet}
                      rows={2}
                      onChange={(e) => updateProjectBullet(proj.id, bi, e.target.value)}
                      placeholder="Describe what you built..."
                      className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <button
                      onClick={() => removeProjectBullet(proj.id, bi)}
                      className="text-slate-300 hover:text-red-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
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
    </div>
  );
}
