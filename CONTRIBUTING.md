# Contributing to JobMatch AI

Thanks for helping job seekers apply smarter!

## Setup
```bash
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm run build
```

## Guidelines
- Keep everything client-side: no backend calls, no analytics, no storing user text.
- Analysis logic lives in `src/lib/` and must stay pure and unit-tested. Add tests for new behaviour.
- Adding skills? Edit `src/lib/skills.ts` with a category and realistic aliases, and add/extend a test.
- Be honest in generated text: templates must never encourage fabricating experience or metrics.
- Small, focused PRs with a clear description are easiest to merge.

## Reporting bugs
Use the issue templates. Include steps to reproduce and, if relevant, sample (non-personal) resume/JD text.
