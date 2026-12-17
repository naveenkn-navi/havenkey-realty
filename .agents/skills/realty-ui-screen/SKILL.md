---
name: realty-ui-screen
description: >-
  Use this skill when building or updating Next.js App Router pages,
  Tailwind v4 / shadcn/ui components, or Leaflet map screens in HavenKey Realty.
---

# HavenKey Realty UI Screen Checklist

1. **Design Tokens & Formatting:**
   - Palette: Classic Navy (`#0F172A`), Crisp White (`#FFFFFF`), Off-White Canvas (`#F8FAFC`), Slate Blue (`#2563EB`), Stone/Slate Borders (`#E2E8F0`).
   - Use `src/lib/format.ts` for all prices (`₹1.85 Cr`, `₹85.00 L`, `₹1.45 L/mo`), `BHK` labels (`3 BHK`, `4 BHK`), and `Sq. Ft.` formatting.
   - Apply `tabular-nums` to prices, stats, and EMI breakdowns.
2. **Responsiveness:**
   - Verify Mobile (`< 768px`), Tablet (`768px–1023px`), and Desktop (`>= 1024px`) layouts.
   - On `/listings`, support Split View (default on desktop), Grid View, and Full Map View, with a mobile floating Map/List toggle and filter drawer.
   - On `/properties/[slug]`, provide a 5-photo Bento Gallery on desktop, swipeable carousel on mobile, lightbox modal, and sticky Tour Inquiry panel (fixed bottom bar on mobile).
3. **Next.js & Leaflet Rules:**
   - Load Leaflet components only with `next/dynamic(..., { ssr: false })`.
   - Wrap any component calling `useSearchParams()` in `<Suspense>`.
4. **Verify:**
   - Run `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
