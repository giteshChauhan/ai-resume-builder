import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Resume,
  ResumeEntry,
  LLMConfig,
  AIMessage,
  WorkExperience,
  Project,
  Education,
  SkillCategory,
} from './types';
import { defaultResume, defaultResumeEntry, DEFAULT_RESUME_ID, makeResumeEntry } from './defaults';
import { generateId } from './utils';

interface ResumeStore {
  // ── Active resume (working copy) ──────────────────────────────────────────
  resume: Resume;
  // ── Multi-resume file system ───────────────────────────────────────────────
  resumes: ResumeEntry[];
  activeResumeId: string;
  // ── Other state ───────────────────────────────────────────────────────────
  jobDescription: string;
  llmConfig: LLMConfig;
  messages: AIMessage[];
  isAILoading: boolean;
  activeSection: string;

  // ── Resume mutations ───────────────────────────────────────────────────────
  updateField: <K extends keyof Resume>(key: K, value: Resume[K]) => void;
  updateContact: (updates: Partial<Resume['contact']>) => void;

  updateWorkExperience: (id: string, updates: Partial<Omit<WorkExperience, 'id' | 'bullets'>>) => void;
  addWorkExperience: () => void;
  removeWorkExperience: (id: string) => void;
  updateWorkBullet: (expId: string, index: number, value: string) => void;
  addWorkBullet: (expId: string) => void;
  removeWorkBullet: (expId: string, index: number) => void;

  updateProject: (id: string, updates: Partial<Omit<Project, 'id' | 'bullets'>>) => void;
  addProject: () => void;
  removeProject: (id: string) => void;
  updateProjectBullet: (projId: string, index: number, value: string) => void;
  addProjectBullet: (projId: string) => void;
  removeProjectBullet: (projId: string, index: number) => void;

  updateEducation: (id: string, updates: Partial<Omit<Education, 'id'>>) => void;

  updateSkill: (id: string, updates: Partial<Omit<SkillCategory, 'id'>>) => void;
  addSkill: () => void;
  removeSkill: (id: string) => void;

  setPageBreaks: (breaks: string[]) => void;

  // ── Multi-resume actions ───────────────────────────────────────────────────
  /** Save current working copy back to the resumes list, then switch. */
  switchResume: (id: string) => void;
  createResume: (name?: string) => void;
  duplicateResume: (id: string) => void;
  renameResume: (id: string, name: string) => void;
  deleteResume: (id: string) => void;
  /** Save current working copy into resumes list (call before export). */
  saveCurrentResume: () => void;
  importResumes: (entries: ResumeEntry[]) => void;
  clearAll: () => void;
  resetResume: () => void;

  // ── Misc ──────────────────────────────────────────────────────────────────
  setJobDescription: (jd: string) => void;
  setLLMConfig: (config: Partial<LLMConfig>) => void;
  addMessage: (message: AIMessage) => void;
  clearMessages: () => void;
  setIsAILoading: (loading: boolean) => void;
  setActiveSection: (section: string) => void;
}

/** Syncs the working `resume` into the `resumes` array entry. */
function syncActive(resume: Resume, resumes: ResumeEntry[], activeId: string): ResumeEntry[] {
  return resumes.map((r) => (r.id === activeId ? { ...r, data: resume, updatedAt: Date.now() } : r));
}

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      resume: defaultResume,
      resumes: [defaultResumeEntry],
      activeResumeId: DEFAULT_RESUME_ID,
      jobDescription: '',
      llmConfig: { provider: 'openai', apiKey: '', model: 'gpt-4o-mini' },
      messages: [],
      isAILoading: false,
      activeSection: 'personal',

      // ── Resume field mutations (all also sync resumes[]) ──────────────────

      updateField: (key, value) =>
        set((s) => {
          const resume = { ...s.resume, [key]: value };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateContact: (updates) =>
        set((s) => {
          const resume = { ...s.resume, contact: { ...s.resume.contact, ...updates } };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateWorkExperience: (id, updates) =>
        set((s) => {
          const resume = {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === id ? { ...we, ...updates } : we
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      addWorkExperience: () =>
        set((s) => {
          const resume = {
            ...s.resume,
            workExperience: [
              ...s.resume.workExperience,
              { id: generateId(), company: 'Company Name', role: 'Your Role', startDate: 'Jan 2024', endDate: 'Present', location: 'Location', bullets: ['Describe a key achievement here.'] },
            ],
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      removeWorkExperience: (id) =>
        set((s) => {
          const resume = { ...s.resume, workExperience: s.resume.workExperience.filter((we) => we.id !== id) };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateWorkBullet: (expId, index, value) =>
        set((s) => {
          const resume = {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === expId ? { ...we, bullets: we.bullets.map((b, i) => (i === index ? value : b)) } : we
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      addWorkBullet: (expId) =>
        set((s) => {
          const resume = {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === expId ? { ...we, bullets: [...we.bullets, ''] } : we
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      removeWorkBullet: (expId, index) =>
        set((s) => {
          const resume = {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === expId ? { ...we, bullets: we.bullets.filter((_, i) => i !== index) } : we
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateProject: (id, updates) =>
        set((s) => {
          const resume = {
            ...s.resume,
            projects: s.resume.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      addProject: () =>
        set((s) => {
          const resume = {
            ...s.resume,
            projects: [...s.resume.projects, { id: generateId(), name: 'Project Name', startDate: 'Jan 2024', endDate: 'Present', bullets: ['Describe what you built and the impact.'] }],
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      removeProject: (id) =>
        set((s) => {
          const resume = { ...s.resume, projects: s.resume.projects.filter((p) => p.id !== id) };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateProjectBullet: (projId, index, value) =>
        set((s) => {
          const resume = {
            ...s.resume,
            projects: s.resume.projects.map((p) =>
              p.id === projId ? { ...p, bullets: p.bullets.map((b, i) => (i === index ? value : b)) } : p
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      addProjectBullet: (projId) =>
        set((s) => {
          const resume = {
            ...s.resume,
            projects: s.resume.projects.map((p) =>
              p.id === projId ? { ...p, bullets: [...p.bullets, ''] } : p
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      removeProjectBullet: (projId, index) =>
        set((s) => {
          const resume = {
            ...s.resume,
            projects: s.resume.projects.map((p) =>
              p.id === projId ? { ...p, bullets: p.bullets.filter((_, i) => i !== index) } : p
            ),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateEducation: (id, updates) =>
        set((s) => {
          const resume = {
            ...s.resume,
            education: s.resume.education.map((e) => (e.id === id ? { ...e, ...updates } : e)),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      updateSkill: (id, updates) =>
        set((s) => {
          const resume = {
            ...s.resume,
            skills: s.resume.skills.map((sk) => (sk.id === id ? { ...sk, ...updates } : sk)),
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      addSkill: () =>
        set((s) => {
          const resume = {
            ...s.resume,
            skills: [...s.resume.skills, { id: generateId(), label: 'Category', value: 'skill1, skill2' }],
          };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      removeSkill: (id) =>
        set((s) => {
          const resume = { ...s.resume, skills: s.resume.skills.filter((sk) => sk.id !== id) };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      setPageBreaks: (breaks) =>
        set((s) => {
          const resume = { ...s.resume, pageBreaks: breaks };
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      // ── Multi-resume actions ─────────────────────────────────────────────

      saveCurrentResume: () =>
        set((s) => ({ resumes: syncActive(s.resume, s.resumes, s.activeResumeId) })),

      switchResume: (id) =>
        set((s) => {
          const synced = syncActive(s.resume, s.resumes, s.activeResumeId);
          const target = synced.find((r) => r.id === id);
          if (!target) return {};
          return { resumes: synced, resume: target.data, activeResumeId: id, messages: [] };
        }),

      createResume: (name = 'New Resume') =>
        set((s) => {
          const synced = syncActive(s.resume, s.resumes, s.activeResumeId);
          const entry = makeResumeEntry(name);
          return {
            resumes: [...synced, entry],
            resume: entry.data,
            activeResumeId: entry.id,
            messages: [],
          };
        }),

      duplicateResume: (id) =>
        set((s) => {
          const synced = syncActive(s.resume, s.resumes, s.activeResumeId);
          const source = synced.find((r) => r.id === id);
          if (!source) return {};
          const entry: ResumeEntry = { ...source, id: generateId(), name: `${source.name} (copy)`, updatedAt: Date.now() };
          return {
            resumes: [...synced, entry],
            resume: entry.data,
            activeResumeId: entry.id,
            messages: [],
          };
        }),

      renameResume: (id, name) =>
        set((s) => ({
          resumes: s.resumes.map((r) => (r.id === id ? { ...r, name } : r)),
        })),

      deleteResume: (id) =>
        set((s) => {
          const synced = syncActive(s.resume, s.resumes, s.activeResumeId);
          const remaining = synced.filter((r) => r.id !== id);
          if (remaining.length === 0) {
            const fallback = makeResumeEntry('My Resume');
            return { resumes: [fallback], resume: fallback.data, activeResumeId: fallback.id, messages: [] };
          }
          if (id !== s.activeResumeId) return { resumes: remaining };
          const next = remaining[0];
          return { resumes: remaining, resume: next.data, activeResumeId: next.id, messages: [] };
        }),

      importResumes: (entries) =>
        set((s) => {
          const synced = syncActive(s.resume, s.resumes, s.activeResumeId);
          // Merge: skip entries whose id already exists
          const existingIds = new Set(synced.map((r) => r.id));
          const newEntries = entries.filter((e) => !existingIds.has(e.id));
          return { resumes: [...synced, ...newEntries] };
        }),

      clearAll: () => {
        const entry = makeResumeEntry('My Resume');
        set({ resumes: [entry], resume: entry.data, activeResumeId: entry.id, messages: [], jobDescription: '' });
      },

      resetResume: () =>
        set((s) => {
          const resume = defaultResume;
          return { resume, resumes: syncActive(resume, s.resumes, s.activeResumeId) };
        }),

      // ── Misc ──────────────────────────────────────────────────────────────
      setJobDescription: (jd) => set({ jobDescription: jd }),
      setLLMConfig: (config) => set((s) => ({ llmConfig: { ...s.llmConfig, ...config } })),
      addMessage: (message) => set((s) => ({ messages: [...s.messages, message] })),
      clearMessages: () => set({ messages: [] }),
      setIsAILoading: (loading) => set({ isAILoading: loading }),
      setActiveSection: (section) => set({ activeSection: section }),
    }),
    {
      name: 'ai-resume-builder-store',
      partialize: (s) => ({
        resume: s.resume,
        resumes: s.resumes,
        activeResumeId: s.activeResumeId,
        jobDescription: s.jobDescription,
        llmConfig: { ...s.llmConfig, apiKey: '' },
      }),
    }
  )
);
