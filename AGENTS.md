# HavenKey Realty — Agent Instructions

- **Git Policy:** Do **not** perform `git commit` or `git push` (to local or GitHub) without an explicit request from the user.
- **Product & UI Standard:** HavenKey Realty is a portfolio-grade, commercial-quality Luxury Real Estate web application. All screens must be responsive across Mobile (`< 768px`), Tablet (`768px–1023px`), and Desktop (`>= 1024px`), with zero dead-end screens, zero placeholder lorem-ipsum, and consistent Indian luxury real-estate formatting (`INR Lakhs / Crores`, `2 BHK / 3 BHK / 4 BHK`, `Sq. Ft.`) centralized in `src/lib/format.ts`.
- **Visual Design System:** Classic Navy (`#0F172A`), Crisp White (`#FFFFFF`), Slate Canvas (`#F8FAFC`), and Slate Blue (`#2563EB`) accents. Use `tabular-nums` for all prices, area metrics, and EMI calculations.
- **Stack & Architecture Rules:**
  - Next.js App Router (`src/app`), React 19, TypeScript (`strict: true`), Tailwind CSS v4, `shadcn/ui`-style primitives, `lucide-react`, `zod` + `react-hook-form`.
  - Always use `npm` (never `pnpm` or `yarn` in this repo).
  - Always load Leaflet (`leaflet` / `react-leaflet`) via `next/dynamic(..., { ssr: false })` so SSR/static builds never access `window`.
  - Wrap client components using `useSearchParams()` in a `<Suspense>` boundary.
  - Keep all data reads behind `src/lib/data/` repositories so Milestone 1 (seed data) transitions cleanly to Milestone 2 (Supabase PostgreSQL) without rewriting UI components.
- **Security Priority (Milestones 2–3):**
  - Never weaken Supabase Row Level Security (RLS) policies or expose `SUPABASE_SERVICE_ROLE_KEY` in client bundles.
  - Enforce `admin` role checks server-side (middleware, Server Actions / Route Handlers, and RLS) in addition to UI gating.
- **Verification Policy:** Always run `npx tsc --noEmit`, `npm run lint`, and `npm run build` after changes and report only directly observed results.
- **Canonical Docs:**
  - Master Plan & Milestones: `docs/PLAN.md`
  - Engineering Learnings & Gotchas: `docs/ENGINEERING_LEARNINGS.md`
  - Project Skills: `.agents/skills/realty-ui-screen/SKILL.md`, `.agents/skills/supabase-schema-rls/SKILL.md`, `.agents/skills/local-verify/SKILL.md`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
