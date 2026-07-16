<div align="center">
  <img src="public/logo.jpg" alt="AI Resume Builder" height="80" />
  <h1>AI Resume Builder</h1>
  <p><strong>An open-source, privacy-first, client-side resume builder powered by AI.</strong></p>

  <a href="https://airesumebuilder.app">🌐 airesumebuilder.app</a> &nbsp;·&nbsp;
  <a href="#-quick-start">Quick Start</a> &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">Contributing</a> &nbsp;·&nbsp;
  <a href="app/legal/page.tsx">Legal</a>

  <br /><br />

  ![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
  ![Open Source](https://img.shields.io/badge/Open%20Source-%E2%9D%A4-red)
  ![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js%2014-black)
  ![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen)
</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI-powered editing** | Integrates with OpenAI, Google Gemini, Anthropic Claude, HuggingFace, and local Ollama models to rewrite and improve your resume |
| 🎨 **Multiple templates** | Switch between Classic, Modern, Executive, and Creative Grid templates instantly |
| 🖼️ **Profile photo support** | Upload, replace, or remove a locally stored portrait for photo-enabled templates |
| 📊 **Inline ATS scoring** | Every bullet point and your summary receive a live 0–100 ATS score with actionable improvement tips |
| 📄 **Precision PDF export** | Export clean, watermark-free PDFs with drag-and-drop page break control |
| 🗂 **Multi-resume management** | Create, rename, duplicate, switch between, and export multiple resumes — all stored locally |
| 🔒 **100% client-side** | Zero server, zero tracking, zero accounts. All data lives in your browser's `localStorage` |
| 📥 **Import / Export JSON** | Backup all resumes to a JSON file and restore them on any device |
| ↔️ **Resizable panels** | Drag the handles between Editor, Preview, and AI panels to your preferred layout |
| ⚖️ **Open source / MIT** | Fork it, extend it, deploy it — contributions welcome |

---

## 🖼 Screenshots

> _Screenshots coming soon. Run locally or checkout airesumebuilder.com to explore the full UI._

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) (App Router, TypeScript) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| State | [Zustand](https://zustand-demo.pmnd.rs) + `persist` middleware (localStorage) |
| AI | REST calls to your chosen LLM provider (key stored client-side only) |
| Icons | [Lucide React](https://lucide.dev) |
| PDF | Browser `window.print()` with custom `@page` CSS |

---

## 🚀 Quick Start

```bash
# 1. Clone
git clone https://github.com/giteshChauhan/ai-resume-builder.git
cd ai-resume-builder

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — no `.env` required.  
To use AI features, paste your API key directly in the **AI Assistant** panel (stored only in your browser).

---

## 📁 Project Structure

```
ai-resume-builder/
├── app/
│   ├── page.tsx              # Main layout — resizable panels + export dropdown
│   ├── globals.css           # Print CSS (@page margin:0, visibility approach)
│   └── legal/page.tsx        # Privacy Policy, Terms of Service, Copyright
│
├── components/
│   ├── ai/
│   │   └── AIAssistant.tsx   # Chat panel + LLM config
│   ├── editor/
│   │   └── EditorPanel.tsx   # Left panel — form fields + inline ATS badges
│   ├── resume/
│   │   ├── GapZone.tsx       # Drag-and-drop page-break zone component
│   │   ├── ResumePreview.tsx # Center panel — template selector + page breaks
│   │   └── ResumeSwitcher.tsx# Resume file-manager dropdown
│   └── templates/
│       ├── types.ts          # TemplateProps & TemplateDefinition interfaces
│       ├── index.ts          # 🔑 Template registry — add your template here
│       ├── ClassicTemplate.tsx
│       ├── ModernTemplate.tsx
│       ├── ExecutiveTemplate.tsx
│       └── CreativeGridTemplate.tsx
│
├── lib/
│   ├── ats.ts                # ATS scoring engine (scoreBullet, scoreSummary)
│   ├── defaults.ts           # Default resume data + makeResumeEntry helper
│   ├── store.ts              # Zustand store — resume state + multi-resume CRUD
│   ├── types.ts              # TypeScript interfaces (Resume, ResumeEntry, …)
│   └── utils.ts              # generateId, cn, …
│
├── public/
│   └── templates/            # Template preview thumbnails (210×297 px PNG)
│
├── CONTRIBUTING.md
├── LICENSE                   # MIT
└── README.md
```

---

## 🤝 Contributing

Contributions are what make open source great.  
We have **two open feature branches** specifically designed for community contributions:

| Branch | Purpose |
|---|---|
| `feature-template` | Add new resume visual templates |
| `feature-ats` | Improve the ATS scoring engine or add inline recommendation features |

### How to contribute

1. **Fork** the repository on GitHub.
2. **Clone** your fork: `git clone https://github.com/<you>/ai-resume-builder.git`
3. **Checkout** the relevant feature branch:
   ```bash
   git checkout feature-template   # for new templates
   # or
   git checkout feature-ats        # for ATS / recommendation improvements
   ```
4. Create your feature sub-branch off it:
   ```bash
   git checkout -b feature-template/my-minimal-template
   ```
5. Make your changes, commit, and **push** to your fork.
6. Open a **Pull Request** against the same feature branch (`feature-template` or `feature-ats`), not against `main`.
7. The maintainer will review, merge to the feature branch, and periodically merge to `dev` → `main`.

### Want to propose a brand-new feature branch?

Send an email to **[support@airesumebuilder.app](mailto:support@airesumebuilder.app)** with:
- A short description of the feature
- Why it belongs in the project
- Whether you'd like to be the branch maintainer

Once approved you'll receive a feature branch to work on.

For detailed contribution guidelines, coding standards, and step-by-step walkthroughs for adding templates and ATS improvements, see **[CONTRIBUTING.md](CONTRIBUTING.md)**.

---

## 📜 License

Copyright © 2026 Gitesh Chauhan.  
Released under the [MIT License](LICENSE).
