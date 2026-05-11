import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Resume,
  LLMConfig,
  AIMessage,
  WorkExperience,
  Project,
  Education,
  SkillCategory,
} from './types';
import { defaultResume } from './defaults';
import { generateId } from './utils';

interface ResumeStore {
  resume: Resume;
  jobDescription: string;
  llmConfig: LLMConfig;
  messages: AIMessage[];
  isAILoading: boolean;
  activeSection: string;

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

  setJobDescription: (jd: string) => void;
  setLLMConfig: (config: Partial<LLMConfig>) => void;
  addMessage: (message: AIMessage) => void;
  clearMessages: () => void;
  setIsAILoading: (loading: boolean) => void;
  setActiveSection: (section: string) => void;
  resetResume: () => void;
}

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set) => ({
      resume: defaultResume,
      jobDescription: '',
      llmConfig: { provider: 'openai', apiKey: '', model: 'gpt-4o-mini' },
      messages: [],
      isAILoading: false,
      activeSection: 'personal',

      updateField: (key, value) =>
        set((s) => ({ resume: { ...s.resume, [key]: value } })),

      updateContact: (updates) =>
        set((s) => ({ resume: { ...s.resume, contact: { ...s.resume.contact, ...updates } } })),

      updateWorkExperience: (id, updates) =>
        set((s) => ({
          resume: {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === id ? { ...we, ...updates } : we
            ),
          },
        })),

      addWorkExperience: () =>
        set((s) => ({
          resume: {
            ...s.resume,
            workExperience: [
              ...s.resume.workExperience,
              {
                id: generateId(),
                company: 'Company Name',
                role: 'Your Role',
                startDate: 'Jan 2024',
                endDate: 'Present',
                location: 'Location',
                bullets: ['Describe a key achievement here.'],
              },
            ],
          },
        })),

      removeWorkExperience: (id) =>
        set((s) => ({
          resume: { ...s.resume, workExperience: s.resume.workExperience.filter((we) => we.id !== id) },
        })),

      updateWorkBullet: (expId, index, value) =>
        set((s) => ({
          resume: {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === expId
                ? { ...we, bullets: we.bullets.map((b, i) => (i === index ? value : b)) }
                : we
            ),
          },
        })),

      addWorkBullet: (expId) =>
        set((s) => ({
          resume: {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === expId ? { ...we, bullets: [...we.bullets, ''] } : we
            ),
          },
        })),

      removeWorkBullet: (expId, index) =>
        set((s) => ({
          resume: {
            ...s.resume,
            workExperience: s.resume.workExperience.map((we) =>
              we.id === expId ? { ...we, bullets: we.bullets.filter((_, i) => i !== index) } : we
            ),
          },
        })),

      updateProject: (id, updates) =>
        set((s) => ({
          resume: {
            ...s.resume,
            projects: s.resume.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
          },
        })),

      addProject: () =>
        set((s) => ({
          resume: {
            ...s.resume,
            projects: [
              ...s.resume.projects,
              {
                id: generateId(),
                name: 'Project Name',
                startDate: 'Jan 2024',
                endDate: 'Present',
                bullets: ['Describe what you built and the impact.'],
              },
            ],
          },
        })),

      removeProject: (id) =>
        set((s) => ({
          resume: { ...s.resume, projects: s.resume.projects.filter((p) => p.id !== id) },
        })),

      updateProjectBullet: (projId, index, value) =>
        set((s) => ({
          resume: {
            ...s.resume,
            projects: s.resume.projects.map((p) =>
              p.id === projId
                ? { ...p, bullets: p.bullets.map((b, i) => (i === index ? value : b)) }
                : p
            ),
          },
        })),

      addProjectBullet: (projId) =>
        set((s) => ({
          resume: {
            ...s.resume,
            projects: s.resume.projects.map((p) =>
              p.id === projId ? { ...p, bullets: [...p.bullets, ''] } : p
            ),
          },
        })),

      removeProjectBullet: (projId, index) =>
        set((s) => ({
          resume: {
            ...s.resume,
            projects: s.resume.projects.map((p) =>
              p.id === projId ? { ...p, bullets: p.bullets.filter((_, i) => i !== index) } : p
            ),
          },
        })),

      updateEducation: (id, updates) =>
        set((s) => ({
          resume: {
            ...s.resume,
            education: s.resume.education.map((e) => (e.id === id ? { ...e, ...updates } : e)),
          },
        })),

      updateSkill: (id, updates) =>
        set((s) => ({
          resume: {
            ...s.resume,
            skills: s.resume.skills.map((sk) => (sk.id === id ? { ...sk, ...updates } : sk)),
          },
        })),

      addSkill: () =>
        set((s) => ({
          resume: {
            ...s.resume,
            skills: [...s.resume.skills, { id: generateId(), label: 'Category', value: 'skill1, skill2' }],
          },
        })),

      removeSkill: (id) =>
        set((s) => ({
          resume: { ...s.resume, skills: s.resume.skills.filter((sk) => sk.id !== id) },
        })),

      setJobDescription: (jd) => set({ jobDescription: jd }),

      setLLMConfig: (config) => set((s) => ({ llmConfig: { ...s.llmConfig, ...config } })),

      addMessage: (message) => set((s) => ({ messages: [...s.messages, message] })),

      clearMessages: () => set({ messages: [] }),

      setIsAILoading: (loading) => set({ isAILoading: loading }),

      setActiveSection: (section) => set({ activeSection: section }),

      resetResume: () => set({ resume: defaultResume }),
    }),
    {
      name: 'ai-resume-builder-store',
      // Never persist API keys
      partialize: (s) => ({
        resume: s.resume,
        jobDescription: s.jobDescription,
        llmConfig: { ...s.llmConfig, apiKey: '' },
      }),
    }
  )
);
