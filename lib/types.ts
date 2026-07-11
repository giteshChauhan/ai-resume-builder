export interface ContactInfo {
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  website?: string;
  location?: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  location: string;
  bullets: string[];
}

export interface Project {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  bullets: string[];
  link?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  cgpa?: string;
  startDate?: string;
  endDate?: string;
}

export interface SkillCategory {
  id: string;
  label: string;
  value: string;
}

export interface SoftwareLogo {
  id: string;
  name: string;
  /** Compressed local image data URL. */
  image: string;
}

export interface Resume {
  name: string;
  title: string;
  /** Optional compressed data URL used by photo-enabled templates. */
  photo?: string;
  /** Creative template portrait size percentage. */
  photoSize?: number;
  /** Creative template portrait crop/zoom percentage. */
  photoZoom?: number;
  /** Horizontal focal point used when cropping the creative portrait. */
  photoPositionX?: number;
  /** Vertical focal point used when cropping the creative portrait. */
  photoPositionY?: number;
  contact: ContactInfo;
  summary: string;
  workExperience: WorkExperience[];
  projects: Project[];
  education: Education[];
  skills: SkillCategory[];
  /** Optional software/tool logos used by visual portfolio templates. */
  softwareLogos?: SoftwareLogo[];
  /** Section keys that should start a new page when printing */
  pageBreaks: string[];
  /** ID of the active display template (default: 'classic') */
  templateId?: string;
}

export interface ResumeEntry {
  id: string;
  name: string;
  data: Resume;
  updatedAt: number;
}

export type LLMProvider = 'openai' | 'gemini' | 'anthropic' | 'huggingface' | 'ollama';

export const LLM_PROVIDERS: { value: LLMProvider; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'anthropic', label: 'Anthropic Claude' },
  { value: 'huggingface', label: 'HuggingFace' },
  { value: 'ollama', label: 'Ollama (Local)' },
];

export const DEFAULT_MODELS: Record<LLMProvider, string> = {
  openai: 'gpt-4o-mini',
  gemini: 'gemini-2.5-flash',
  anthropic: 'claude-3-haiku-20240307',
  huggingface: 'mistralai/Mistral-7B-Instruct-v0.2',
  ollama: 'llama3.2',
};

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
