---
name: local-verify
description: >-
  Use this skill to verify TypeScript, ESLint, and Next.js production builds
  for HavenKey Realty.
---

# Local Verification Workflow

Run from `c:\Projects\web-portfolio\havenkey-realty`:

```powershell
npx tsc --noEmit
npm run lint
npm run build
```

For interactive smoke testing:
```powershell
npm run dev
```
Check `/`, `/listings`, and `/properties/[slug]` across desktop (`1440px`), tablet (`768px`), and mobile (`390px`) viewports.
