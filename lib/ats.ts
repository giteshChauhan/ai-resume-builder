import type { Resume } from './types';

// ── Action-verb dictionary ─────────────────────────────────────────────────────
const ACTION_VERBS = new Set([
  'accelerated','achieved','architected','automated','built','championed',
  'collaborated','converted','created','cut','decreased','delivered','deployed',
  'designed','developed','devised','directed','drove','enabled','engineered',
  'enhanced','established','exceeded','executed','expanded','generated','grew',
  'guided','implemented','improved','increased','integrated','launched','led',
  'managed','migrated','modernized','optimized','orchestrated','oversaw',
  'pioneered','produced','reduced','refactored','resolved','revamped','scaled',
  'shipped','spearheaded','streamlined','transformed','upgraded',
]);

// ── Score shapes ───────────────────────────────────────────────────────────────

export interface TextScore {
  /** 0–100 */
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  /** Actionable improvement tips. Empty when there's nothing to fix. */
  tips: string[];
}

// ── Individual scorers ─────────────────────────────────────────────────────────

/**
 * Score a single resume bullet point (work experience or project).
 * Returns score 0–100, a label, and up-to-3 actionable tips.
 */
export function scoreBullet(text: string): TextScore {
  const trimmed = text.trim();
  if (!trimmed) return { score: 0, label: 'Weak', tips: ['Empty bullet — add a meaningful achievement.'] };

  const tips: string[] = [];
  let score = 40; // baseline

  // 1. Starts with a strong action verb (+20)
  const firstWord = trimmed.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '');
  if (ACTION_VERBS.has(firstWord)) {
    score += 20;
  } else {
    tips.push(`Start with an action verb — e.g. "Built", "Led", "Reduced".`);
  }

  // 2. Contains at least one number (+15)
  if (/\d/.test(trimmed)) {
    score += 15;
  } else {
    tips.push('Quantify impact — add metrics, numbers, or percentages.');
  }

  // 3. Has a strong impact signal (%/$×/by N) (+10)
  if (/\d+\s*%|\$\s*\d+|\d+\s*x\b|\bby \d+/i.test(trimmed)) {
    score += 10;
  }

  // 4. Length sweet-spot (50–220 chars): +10 or −12/−8
  if (trimmed.length < 40) {
    score -= 12;
    tips.push('Too brief — expand with context and results.');
  } else if (trimmed.length > 240) {
    score -= 8;
    tips.push('A bit long — aim for one clear statement per bullet.');
  } else {
    score += 10;
  }

  // 5. No first-person pronouns (−10)
  if (/\b(I|me|my|myself)\b/.test(trimmed)) {
    score -= 10;
    tips.push('Remove first-person pronouns (I, me, my).');
  }

  // 6. Passive voice signal (−5)
  if (/\b(was|were|been|being)\s+\w+ed\b/i.test(trimmed)) {
    score -= 5;
    tips.push('Prefer active voice ("Built X" vs. "X was built").');
  }

  // Keep only the 3 most important tips
  const finalTips = tips.slice(0, 3);
  const finalScore = Math.min(100, Math.max(0, score));
  return { score: finalScore, label: getLabel(finalScore), tips: finalTips };
}

/**
 * Score a professional summary paragraph.
 */
export function scoreSummary(text: string): TextScore {
  const trimmed = text.trim();
  if (!trimmed) return { score: 0, label: 'Weak', tips: ['Add a professional summary.'] };

  const tips: string[] = [];
  let score = 40;

  // Word count (25–100 is ideal)
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount < 20) {
    score -= 15;
    tips.push('Too short — aim for 2–4 sentences (25–100 words).');
  } else if (wordCount > 110) {
    score -= 10;
    tips.push('Too long — trim to 2–4 focused sentences.');
  } else {
    score += 20;
  }

  // Numbers / years of experience (+15)
  if (/\d/.test(trimmed)) {
    score += 15;
  } else {
    tips.push('Mention years of experience or a key quantified achievement.');
  }

  // No first-person pronouns (+10 / −10)
  if (/\b(I|me|my|myself)\b/.test(trimmed)) {
    score -= 10;
    tips.push('Remove first-person pronouns (I, me, my).');
  } else {
    score += 10;
  }

  // Contains professional signal words (+10)
  if (/\b(experience|expertise|developer|engineer|manager|analyst|built|led|designed)\b/i.test(trimmed)) {
    score += 10;
  }

  const finalTips = tips.slice(0, 3);
  const finalScore = Math.min(100, Math.max(0, score));
  return { score: finalScore, label: getLabel(finalScore), tips: finalTips };
}

// ── Overall resume ATS score ──────────────────────────────────────────────────

/**
 * Compute an overall ATS score for the full resume (0–100).
 * Averages scores across the summary and all bullet points.
 */
export function scoreResume(resume: Resume): number {
  const scores: number[] = [];
  if (resume.summary) scores.push(scoreSummary(resume.summary).score);
  resume.workExperience.forEach((we) =>
    we.bullets.filter(Boolean).forEach((b) => scores.push(scoreBullet(b).score))
  );
  resume.projects.forEach((p) =>
    p.bullets.filter(Boolean).forEach((b) => scores.push(scoreBullet(b).score))
  );
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getLabel(score: number): TextScore['label'] {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Weak';
}

/**
 * Returns Tailwind classes for a score-coloured badge.
 * Usage: `<span className={getScoreClasses(score)}>...</span>`
 */
export function getScoreClasses(score: number): string {
  if (score >= 80) return 'text-green-700 bg-green-50 border-green-300';
  if (score >= 60) return 'text-yellow-700 bg-yellow-50 border-yellow-300';
  if (score >= 40) return 'text-orange-600 bg-orange-50 border-orange-300';
  return 'text-red-600 bg-red-50 border-red-300';
}
