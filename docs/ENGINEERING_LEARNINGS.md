# HavenKey Realty — Engineering Learnings

Concrete bugs, gotchas, and fixes discovered during development (derived from git history). Read before adding features or starting similar Next.js + Supabase projects.

## 1. Supabase PostgreSQL, Auth & Grants
- **Missing Table `GRANT`s on SQL Editor Tables (`635c75a`):** Tables created via the Supabase SQL Editor do **not** automatically grant `SELECT/INSERT/UPDATE/DELETE` to `anon` and `authenticated`. Without explicit `GRANT` statements, PostgREST returns `42501 permission denied for table profiles`, which silently broke Demo Admin role detection (`profiles.role` fell back to `'user'`). Always include `GRANT USAGE ON SCHEMA public` and per-table `GRANT`s in `001_initial_schema.sql` alongside RLS policies.
- **New Supabase Publishable Keys:** Modern Supabase projects issue `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) instead of legacy `ANON_KEY`. Support both in `src/lib/supabase/config.ts`.
- **Cookie-Synced Redirect After Login (`635c75a`):** Using client-only `router.push('/admin')` immediately after `signInWithPassword` can race with SSR cookie propagation; using `window.location.assign(...)` ensures the browser sends the freshly set auth cookies to server layouts and proxy guards.
- **Demo Buyer Landing Route (`b6ee772`):** Redirecting a fresh Demo Buyer straight to `/favorites` shows an empty shortlist; redirect Demo Buyer to `/` (Home) and Demo Admin to `/admin`.

## 2. Next.js 16, Live Data & Performance
- **Public Pages Sticking to Seed Data (`b6ee772`):** After adding Admin CRUD, public pages (`/`, `/listings`, `/properties/[slug]`) initially kept showing static `SEED_PROPERTIES` (missing newly added photos/counts) because they read from synchronous seed helpers and used `generateStaticParams()`. Switch public pages to `export const dynamic = "force-dynamic"` reading from a **server-only** `src/lib/data/server-repository.ts` (never import `next/headers` or server-only modules into shared client files!).
- **Middleware Auth Latency on Public Clicks (`b6ee772`):** Calling `supabase.auth.getUser()` inside middleware on every route added a network round-trip to every link prefetch and click. Skip `getUser()` on public routes and run the server-side auth/role check only on `/admin/*`. Use a cookie-free public Supabase client for public catalog queries and fetch only targeted rows (e.g., 3 similar properties).
- **Vercel–Supabase Region Alignment (`55ce234`):** Supabase hosted in Mumbai (`ap-south-1`) paired with Vercel's default Washington, D.C. (`iad1`) caused 250–350ms latency per DB query. Adding `vercel.json` with `{ "regions": ["bom1"] }` colocates Vercel Functions in Mumbai.
- **Next.js 16 `proxy.ts` Convention (`55ce234`):** Next.js 16 deprecates `src/middleware.ts` in favor of `src/proxy.ts` (`export async function proxy`).
- **Stale `.next/types` After Moving Route Groups (`55ce234`):** Moving pages into `src/app/(site)/` leaves stale paths in `.next/types/validator.ts`; clear `.next` and run `npx next typegen` before `tsc`.
- **External Image URLs (`b6ee772`):** Restricting `images.remotePatterns` to only Unsplash/Supabase breaks when admins paste URLs from other domains; use `{ protocol: "https", hostname: "**" }`.

## 3. Maps & Regional Assets
- **CartoDB API Key Watermarks (`aa017b1`):** `basemaps.cartocdn.com` tiles show `API KEY REQUIRED` watermarks. Use free standard OpenStreetMap tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) with attribution.
- **Leaflet SSR & Z-Index Isolation (`55ce234`):** Always import Leaflet via `next/dynamic(..., { ssr: false })` and wrap maps in `relative isolate z-0` so Leaflet's zoom controls and panes never overlap sticky headers or drawers.
- **Locale-Matched Portraits (`b6ee772`):** Replace mismatched Western stock portraits with locally served Indian advisor headshots in `public/images/agents/` matched by city/region.

## 4. Responsive UI, Navigation & React 19
- **Route-Group Shell Separation (`55ce234`):** Putting public `Navbar`/`Footer` in the root `layout.tsx` caused stacked double menus on mobile Admin and leaked the public Saved heart into `/admin`. Separate `src/app/(site)/layout.tsx` and `src/app/admin/layout.tsx` (`AdminShell`) from day one.
- **Tablet Navbar Breakpoint (`55ce234`):** Switching to the full desktop nav at `md` (`768px`) caused cramped wrapped links and clipped `Sign Out` on iPad mini (`768px`). Use `lg` (`1024px`) for desktop nav and group account actions into a compact Account Dropdown (name shown at `xl`).
- **One Navigation Mechanism Per Breakpoint (`afc3236`):** On mobile Admin (`< 768px`), having a bottom tab bar + top-right account menu + left hamburger created duplicate options. Keep the left hamburger tablet-only (`md:flex lg:hidden`). On customer mobile (`< 768px`), hide the generic `MobileBottomNav` on `/properties/[slug]` (which has its own `Price + Schedule Tour` bar) and raise `/listings`'s floating `Show Map` pill above the bottom tab bar.
- **Scrollable Sticky Side Panels (`b6ee772`):** A tall sticky sidebar (`TourInquiryForm`) trapped its Submit button below the fold on laptop screens until the left column ended. Add `lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`.
- **Measured Sticky Offsets & `dvh` (`55ce234`):** Measure dynamic filter bars with `ResizeObserver` (`--filters-h`) instead of hard-coding `top-[132px]`, use `dvh` instead of `100vh`, and add `env(safe-area-inset-bottom)` on fixed bottom bars.
- **Inline Form Footers & Mobile Cards (`55ce234`, `afc3236`):** Render Card lists below `md` instead of wide admin tables; keep Cancel/Save form buttons inline at the end of the form rather than floating above mobile tab bars.
- **Active Nav State Prefix Bug (`55ce234`):** `/admin/listings/new` matched `pathname.startsWith('/admin/listings')`, highlighting two nav items at once. Exclude `/admin/listings/new` from the Listings Manager matcher.
- **React 19 ESLint Rules:** Never call `setState` synchronously inside `useEffect` (use `useSyncExternalStore` for `localStorage`, and derived `openPath === pathname` state to auto-close drawers on navigation). Use `useWatch` instead of `watch()` from `react-hook-form`.
- **Real Multi-Device Verification (`55ce234`):** Do not trust Tailwind classes + `next build` alone. Run headless Playwright (`devDependency`) across 7 device widths (`375`–`1440px`) plus Lighthouse audits to catch overflow, clipping, and performance regressions objectively.

## 5. Commercial Brand, WhatsApp, Print Brochures & Admin Analytics
- **Centralized Developer-Controlled Branding:** Keep `brandName`, `logoPath`, `whatsappNumber`, and contact details in `src/config/site.ts` + `BrandLogo` rather than exposing logo uploads inside `/admin`. Swapping a client logo requires only dropping a file into `public/images/brand/` and updating `site.ts`.
- **Compact Mobile WhatsApp FAB:** Oversized floating action buttons crowd 375px viewports. Keep the WhatsApp button compact (`h-11 w-11`) on `< md` positioned above bottom nav bars (`bottom-[calc(4.75rem+env(safe-area-inset-bottom))]`, or `5.25rem` on pages with taller CTA bars), standard (`h-14 w-14`) on `md+`, and `print:hidden`.
- **Zero-Bloat Print/PDF Brochures:** `@media print` rules + a `hidden print:flex` branded header and `print:hidden` on navbars/forms produce crisp 1–2 page residence PDFs for every listing automatically without heavy PDF dependencies.
- **Streamlined 3-Tab Mobile Admin Nav:** Keep Mobile Admin bottom tabs to high-frequency destinations (`Overview`, `Listings`, `Leads`), leaving `Add Residence` inside Overview/Listings and integrating `Contact Messages`, `Export CSV`, and lightweight CSS/SVG `Analytics` charts directly inside `/admin/leads`.
