---
name: local-verify
description: >-
  Use this skill to verify TypeScript, ESLint, Next.js production builds,
  7-device responsive layouts (Playwright), and Lighthouse performance for HavenKey Realty.
---

# Local Verification Workflow

Run from `c:\Projects\web-portfolio\havenkey-realty`:

1. **Static & Build Checks (Required after every change):**
   - If routes were moved across route groups, clear `.next` and run `npx next typegen` first.
   ```powershell
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
2. **Multi-Device Responsive Verification (Playwright — zero MCP popups):**
   - Start local production server: `npx next start -p 3005`
   - Run Playwright headless checks across 7 viewports (`375`, `390`, `412`, `768`, `1180`, `1280`, `1440`) on public routes (`/`, `/listings`, `/properties/[slug]`, `/auth`) and authenticated Demo Admin routes (`/admin`, `/admin/listings`, `/admin/listings/new`, `/admin/leads`), asserting:
     - `0` horizontal overflow (`scrollWidth <= innerWidth`)
     - `1` header per page (no double menus on `/admin/*`, no public Saved link in `/admin/*`)
     - Exact expected hamburger count per breakpoint (`0` on mobile Admin `< 768px`, `1` on tablet `768–1023px`, `0` on desktop `>= 1024px`)
     - `0` clipped header items and `0` same-origin 4xx/5xx responses
     - Listings -> Property Details click-through time `< 1000 ms`
3. **Lighthouse Performance & Accessibility Audits:**
   - Run `npx --yes lighthouse http://127.0.0.1:3005/ --only-categories=performance,accessibility --chrome-flags="--headless --no-sandbox"` on mobile and `--preset=desktop` (targets: 85+ mobile, 95+ desktop, 95+ accessibility, CLS < 0.1).
