# HavenKey Realty — Agent Instructions

- **Git Policy:** Do **not** perform `git commit` or `git push` (to local or GitHub) without an explicit request from the user.
- **Product & UI Standard:** HavenKey Realty is a portfolio-grade, commercial-quality Luxury Real Estate web application. All screens must be responsive across Mobile (`< 768px`), Tablet (`768px–1023px`), and Desktop (`>= 1024px`), with zero dead-end screens, zero placeholder lorem-ipsum, and consistent Indian luxury real-estate formatting (`INR Lakhs / Crores`, `2 BHK / 3 BHK / 4 BHK`, `Sq. Ft.`) centralized in `src/lib/format.ts`.
- **Visual Design System:** Classic Navy (`#0F172A`), Crisp White (`#FFFFFF`), Slate Canvas (`#F8FAFC`), and Slate Blue (`#2563EB`) accents. Use `tabular-nums` for all prices, area metrics, and EMI calculations.
- **Stack & Architecture Rules:**
  - Next.js 16 App Router (`src/app`), React 19, TypeScript (`strict: true`), Tailwind CSS v4, `shadcn/ui`-style primitives, `lucide-react`, `zod` + `react-hook-form`.
  - Always use `npm` (never `pnpm` or `yarn` in this repo).
  - **Shell Separation:** Keep public routes under `src/app/(site)/` (`Navbar` + `Footer` + `MobileBottomNav`) and admin routes under `src/app/admin/` (`AdminShell` only—no public Navbar, Footer, or Saved heart).
  - **Navigation & Responsiveness:** Desktop public nav starts at `lg` (`1024px`, never `md`), with a compact Account Dropdown. Never render duplicate menus on mobile (mobile Admin uses bottom tab bar + top-right Account menu; left hamburger is tablet-only `md:flex lg:hidden`). Constrain tall sticky panels with `lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`.
  - **Maps:** Always load Leaflet via `next/dynamic(..., { ssr: false })` inside a `relative isolate z-0` container, using free OpenStreetMap tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`)—never CartoDB without an API key.
  - **Server vs. Client Data:** Keep pure/isomorphic helpers in `src/lib/data/repository.ts` and server-only Supabase fetchers in `src/lib/data/server-repository.ts`. Public property pages use `dynamic = "force-dynamic"` so Admin edits appear immediately.
  - **Proxy & Region Alignment:** Use `src/proxy.ts` (Next.js 16 convention) and skip `supabase.auth.getUser()` on public routes—only run server-side auth/role checks on `/admin/*`. Keep `vercel.json` aligned to `"regions": ["bom1"]` (Mumbai) to match Supabase `ap-south-1`.
  - Wrap client components using `useSearchParams()` in a `<Suspense>` boundary.
- **Security Priority (Milestones 2–3):**
  - Never weaken Supabase Row Level Security (RLS) policies or expose `SUPABASE_SERVICE_ROLE_KEY` / `sb_secret_*` in client bundles.
  - Always pair RLS policies with explicit `GRANT` statements for `anon` and `authenticated` in `supabase/migrations/` (SQL Editor tables do not auto-grant privileges).
  - Enforce `admin` role checks server-side (`src/proxy.ts`, `src/app/admin/layout.tsx`, and RLS) in addition to UI gating.
- **Verification Policy:** Always run `npx tsc --noEmit`, `npm run lint`, and `npm run build` after changes. For layout/UI changes, verify across mobile (`375px`, `390px`), tablet (`768px`, `1180px`), and desktop (`1280px`, `1440px`) using headless Playwright + Lighthouse and report only directly observed results.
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
