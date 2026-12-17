---
name: realty-ui-screen
description: >-
  Use this skill when building or updating Next.js App Router pages,
  Tailwind v4 / shadcn/ui components, or Leaflet map screens in HavenKey Realty.
---

# HavenKey Realty UI Screen Checklist

1. **Design Tokens & Formatting:**
   - Palette: Classic Navy (`#0F172A`), Crisp White (`#FFFFFF`), Off-White Canvas (`#F8FAFC`), Slate Blue (`#2563EB`), Slate Borders (`#E2E8F0`).
   - Use `src/lib/format.ts` for all INR Lakhs/Crores prices, `BHK` labels, and `Sq. Ft.` formatting with `tabular-nums`.
2. **Shell Separation & Navigation:**
   - Public pages live under `src/app/(site)/` (`Navbar`, `Footer`, `MobileBottomNav`); Admin pages live under `src/app/admin/` (`AdminShell`—no public Navbar, Footer, or Saved heart).
   - Public desktop nav starts at `lg` (`1024px`, never `md`), with a compact Account Dropdown (full name at `xl`).
   - Keep **one** primary nav mechanism per breakpoint (mobile Admin uses bottom tab bar + top-right Account menu; left hamburger is tablet-only `md:flex lg:hidden`).
   - Use shared `src/components/ui/drawer.tsx` (scroll lock, Esc/backdrop close, `dvh`, safe-area padding) and auto-close drawers on route change via derived `openPath === pathname` state (never synchronous `setState` in `useEffect`).
   - Avoid overlapping active states on sibling routes (e.g., `/admin/listings` vs `/admin/listings/new`).
3. **Responsive Layout Guardrails:**
   - Constrain tall sticky side panels with `lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto` so Submit buttons stay reachable.
   - Measure dynamic sticky headers with `ResizeObserver` (`--filters-h`) instead of hard-coded pixel offsets; use `dvh` and `env(safe-area-inset-bottom)`.
   - Render Card lists below `md` (`768px`) instead of wide tables; keep form Cancel/Submit buttons inline at the end of forms.
   - Hide generic `MobileBottomNav` on routes with a dedicated sticky bottom CTA bar (e.g., `/properties/[slug]`), and offset floating pills (`Show Map`) cleanly above it.
4. **Next.js 16, React 19 & Leaflet Rules:**
   - Load Leaflet via `next/dynamic(..., { ssr: false })` inside a `relative isolate z-0` wrapper using free OpenStreetMap tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`).
   - Wrap components calling `useSearchParams()` in `<Suspense>`, use `useWatch` instead of `watch()` in `react-hook-form`, and keep server-only DB imports out of client-imported files.
5. **Verify:**
   - Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and headless Playwright multi-device verification.
