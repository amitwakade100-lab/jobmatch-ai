# JobMatch AI 🎯

**Know your match before you apply.** JobMatch AI compares your resume/profile against a job description and gives you an explainable match score, skill gaps, a prioritised action plan, interview prep questions, and a cover-letter draft — **entirely in your browser**.

🔗 **Live demo:** https://amitwakade100-lab.github.io/jobmatch-ai/

![CI](https://github.com/amitwakade100-lab/jobmatch-ai/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

## Why

Job seekers waste hours applying blind. Existing ATS checkers often upload your resume to a server, hide how the score is computed, and push paid plans. JobMatch AI is free, open source, transparent about its scoring, and private by design: **your text never leaves your browser tab.**

## Features

- 📊 **Explainable match score** — weighted from skill match (70%), keyword coverage (20%), and experience/education signals (10%), with a visible breakdown
- 🧩 **Skill extraction** — curated dictionary across frontend, backend, AI/ML, design, data, DevOps, and mobile, with alias matching (e.g. "React.js", "TS", "tailwind")
- 🎯 **Matched vs missing skills** — grouped chips with categories
- 🗺️ **Prioritised action plan** — what to fix first, with honest resume bullet templates (no fabricated metrics)
- 🎤 **Interview prep** — questions generated from your matched and missing skills
- ✉️ **Cover-letter draft** — editable, generated from your inputs and strengths, one-click copy
- 🤖 **Career Coach chat** — built with [assistant-ui](https://github.com/assistant-ui/assistant-ui); a local rule-based coach answers questions about your gaps, score, and prep with **no API key required**
- 📥 **Export** — download a Markdown report or copy a one-line summary
- ♿ **Accessible** — labels, focus states, keyboard-friendly, responsive

## Privacy

There is no backend, no analytics, and no storage. Analysis runs in client-side TypeScript. Close the tab and everything is gone.

## Quick start

```bash
git clone https://github.com/amitwakade100-lab/jobmatch-ai.git
cd jobmatch-ai
pnpm install   # or npm install
pnpm dev       # http://localhost:5173
```

Scripts: `pnpm test` (Vitest), `pnpm lint` (oxlint), `pnpm run build` (typecheck + Vite build).

## Architecture

```
src/
  lib/
    skills.ts    # curated skill dictionary + extraction
    analyze.ts   # scoring engine, gaps, bullets, questions, cover letter, report
    coach.ts     # local rule-based coach + sample data
  components/
    CoachPanel.tsx  # assistant-ui external-store chat runtime
  App.tsx        # UI
```

The analysis engine is pure, deterministic, and unit-tested (`src/lib/analyze.test.ts`).

### Connecting a real AI model (optional)

The coach uses assistant-ui's external-store runtime. To use a real model, replace the local `coachReply` call in `CoachPanel.tsx` with a fetch to your own backend endpoint (never expose an API key in the browser), or switch to assistant-ui's AI SDK runtime. The analysis context can be sent as part of the prompt.

## Roadmap

- [ ] PDF/DOCX resume import (client-side parsing)
- [ ] More skill dictionaries (marketing, finance, healthcare, …)
- [ ] Role presets and seniority-aware scoring
- [ ] Optional bring-your-own-key AI coach
- [ ] Saved comparisons (localStorage, opt-in)

## Contributing

Issues and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Good first contributions: add skills to the dictionary, improve question templates, or add a language/role preset.

## License & attribution

MIT © Amit Wakade. Chat UI powered by [assistant-ui](https://github.com/assistant-ui/assistant-ui) (MIT). Scores are guidance, not a hiring decision.
