# HavenKey Realty — Engineering Learnings

Append concrete learnings, Next.js/Tailwind/Leaflet gotchas, and fixes discovered during development here.

- **Next.js 16 `next.config.ts`:** `cacheComponents: true` is enabled by default in this scaffold; any client component calling `useSearchParams()` must be wrapped in `<Suspense>` to keep static/prerender builds clean.
- **Leaflet + SSR:** `leaflet` accesses `window` on module evaluation; always import map components via `next/dynamic(..., { ssr: false })` and load Leaflet CSS cleanly in the client map wrapper or global stylesheet.
