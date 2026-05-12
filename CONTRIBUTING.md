# Contributing to AI Resume Builder

Thank you for your interest in contributing! This project is intentionally designed to be open and extensible — especially in two areas where community creativity adds the most value.

---

## Table of Contents

1. [Branch Strategy](#-branch-strategy)
2. [Development Setup](#-development-setup)
3. [Adding a Template](#-adding-a-template)
4. [Improving ATS Scoring](#-improving-ats-scoring)
5. [Proposing a New Feature Branch](#-proposing-a-new-feature-branch)
6. [Pull Request Checklist](#-pull-request-checklist)
7. [Code Style](#-code-style)

---

## 🌿 Branch Strategy

```
main          ← stable, production-ready
  └── dev     ← integration branch; all feature branches merge here first
        ├── feature-template              ← new resume visual templates
        └── feature-ats                   ← ATS scoring + inline recommendations
              └── feature-ats/your-name   ← your personal sub-branch
```

**Rules:**
- Never open a PR directly against `main`.
- PRs from contributors must target `feature-template` or `feature-ats` (or another approved feature branch).
- The maintainer periodically merges feature branches → `dev` → `main`.
- Each feature branch may have its own sub-branches: `feature-template/minimal-dark`, `feature-ats/keyword-density`, etc.

---

## 💻 Development Setup

```bash
git clone https://github.com/giteshChauhan/ai-resume-builder.git
cd ai-resume-builder
npm install
npm run dev          # http://localhost:3000
npm run build        # verify production build passes
```

TypeScript errors are treated as build failures — run `npx tsc --noEmit` before opening a PR.

---

## 🎨 Adding a Template

Templates are self-contained React components that receive typed props and render the resume.  The registry in `components/templates/index.ts` is the single place you need to edit to make your template appear in the app.

### 1. Understand the interface

```ts
// components/templates/types.ts

export interface TemplateProps {
  resume: Resume;           // all resume data

  breakStyle: (key: string) => React.CSSProperties;
  // Returns { breakBefore: 'page', paddingTop: '15mm' } when the key is an
  // active page-break position, otherwise {}.
  // Apply as style prop on the element that opens each section / item.

  GapZone: React.ComponentType<GapZoneProps>;
  // The interactive drag-and-drop zone. Render it between every section and
  // between every item inside a section.

  gapProps: SharedGapProps;
  // Spread this onto every <GapZone> you render:
  //   <GapZone section="workExperience" {...gapProps} />
}
```

### 2. Create your template file

Copy `components/templates/ModernTemplate.tsx` as a starter:

```bash
cp components/templates/ModernTemplate.tsx components/templates/MinimalTemplate.tsx
```

Then edit the JSX.  A few important rules:

| Rule | Why |
|---|---|
| The **root element must have `id="resume-preview"`** | Print CSS targets this ID |
| Keep `width: '210mm'` on the root element | Ensures A4 print dimensions |
| Use **inline styles for print-critical dimensions** (margins, font sizes) | Tailwind print utilities can be unreliable with `@page margin:0` |
| Render `<GapZone section="..." {...gapProps} />` between every section and between items | Preserves drag-and-drop page-break UX |
| Apply `style={breakStyle(key)}` to the element that should break | Enables page breaks to work for your layout |
| No colored backgrounds on content sections unless truly necessary | Many users print in black-and-white |

### 3. Register your template

Open `components/templates/index.ts` and add an entry:

```ts
import MinimalTemplate from './MinimalTemplate';

export const TEMPLATES: TemplateDefinition[] = [
  // ... existing entries ...
  {
    id: 'minimal',                                    // must be unique
    name: 'Minimal',                                  // shown in selector
    description: 'Ultra-clean whitespace-heavy layout.',
    thumbnail: '/templates/minimal.png',              // optional 210×297 preview
    component: MinimalTemplate,
  },
];
```

### 4. Add a thumbnail (optional but appreciated)

Place a `210 × 297 px` PNG at `public/templates/<id>.png`.  
This will be used in a future template gallery view.

### 5. Test it

- Switch to your template in the builder and verify it looks correct on screen.
- Export a PDF and check margins, page breaks, and content flow.
- Run `npx tsc --noEmit` — no TypeScript errors allowed.

---

## 📊 Improving ATS Scoring

The ATS engine lives in `lib/ats.ts`.  It exports two main functions:

```ts
scoreBullet(text: string): TextScore
scoreSummary(text: string): TextScore
```

Each returns `{ score: number (0–100), label, tips: string[] }`.

### Ideas for contributions on `feature-ats`

- **Keyword density checker**: Score based on overlap between bullet text and a job description pasted in the AI panel.
- **Industry-specific action-verb sets**: Add domain-specific verb lists (e.g. for Product, Design, Data Science roles).
- **Passive-voice detector**: Improve the current regex-based check with a more thorough approach.
- **Grammar signal**: Flag very short sentences, repeated words, or missing periods.
- **Overall resume completeness score**: Penalise missing sections (no summary, no projects, etc.).
- **Side-by-side suggestion panel**: Show a dedicated recommendations tab in the AI panel that lists all below-70 bullets with suggested rewrites.

### Scoring contract

- `score` must always be `0–100`.
- `tips` array must have **at most 3 entries** — keep each tip to one actionable sentence.
- Export `getScoreClasses(score: number): string` returns Tailwind classes for the badge colour.
- Do **not** make network calls from `lib/ats.ts` — it must be pure/synchronous.

---

## 📬 Proposing a New Feature Branch

If you want to contribute something that doesn't fit `feature-template` or `feature-ats`, email:

**[support@airesumebuilder.app](mailto:support@airesumebuilder.app)**

Include:
1. A short description of the feature (1–2 sentences)
2. Why it fits the project's privacy-first, client-side philosophy
3. Rough implementation plan
4. Whether you'd like to be the branch maintainer

You'll receive a reply within 5 business days.  Approved features get a named branch (`feature-cover-letter`, `feature-linkedin-import`, etc.) and are listed in the README.

---

## ✅ Pull Request Checklist

Before opening a PR, please verify:

- [ ] Branch targets `feature-template`, `feature-ats`, or another approved branch (not `main`)
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] `npm run build` completes successfully
- [ ] No `console.log` left in production code
- [ ] New templates: tested in both screen view and PDF export
- [ ] ATS changes: `scoreBullet` and `scoreSummary` still return values in `[0, 100]`
- [ ] PR description explains **what** changed and **why**

---

## 🖊 Code Style

- **TypeScript strict mode** — no `any` unless absolutely unavoidable (add a comment if so)
- **Functional components** with hooks only — no class components
- **Zustand mutations** must call `syncActive()` at the end (see `lib/store.ts`)
- **Inline styles** for print-critical dimensions; **Tailwind** for layout and interaction states
- **No new external dependencies** without discussion in an issue first
- File names: `PascalCase` for components, `camelCase` for utilities

---

## 📜 License

By contributing, you agree that your work is released under the [MIT License](LICENSE).  
Copyright © 2026 Gitesh Chauhan.
