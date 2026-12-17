---
name: supabase-schema-rls
description: >-
  Use this skill when authoring Supabase PostgreSQL migrations, RLS policies,
  Storage bucket rules, or SSR auth repositories in HavenKey Realty.
---

# Supabase Schema & RLS Checklist

1. **Normalized Schema:**
   - Core tables: `profiles`, `properties`, `property_images`, `favorites`, `tour_requests`.
   - Mirror all table shapes in `src/lib/types/domain.ts` and `src/lib/data/supabase-mapper.ts`.
2. **Table Grants + Row Level Security (CRITICAL):**
   - Always include explicit `GRANT USAGE ON SCHEMA public` and per-table `GRANT` statements (`SELECT`/`INSERT`/`UPDATE`/`DELETE`) for `anon` and `authenticated` in `supabase/migrations/`—tables created via SQL Editor do not auto-grant them (`42501 permission denied`).
   - Enable RLS on every table:
     - `profiles`: Public read advisors + own row; users cannot self-escalate `role` to `admin`.
     - `properties` & `property_images`: Public `SELECT`; `INSERT / UPDATE / DELETE` restricted to `public.is_admin()`.
     - `favorites`: Users `SELECT / INSERT / DELETE` only where `user_id = auth.uid()`.
     - `tour_requests`: Public/Buyer `INSERT`; Buyer `SELECT` & cancel own rows; `admin` `SELECT` & `UPDATE` all rows.
3. **Storage & External Images:**
   - Bucket `property-images`: public read, `admin`-only upload/delete.
   - Keep `images.remotePatterns` open to `https://**` when admins can paste external URLs.
4. **Auth, Proxy & Performance:**
   - Support both `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) and legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never expose `sb_secret_*` / service-role keys.
   - Use `src/proxy.ts` (Next.js 16) and skip `supabase.auth.getUser()` on public routes—only run server-side auth/role checks on `/admin/*`.
   - Keep server-only DB queries in `src/lib/data/server-repository.ts` using a cookie-free public client for public catalog reads, and set `dynamic = "force-dynamic"` on public catalog pages.
   - Align `vercel.json` `"regions"` (e.g., `["bom1"]`) with the Supabase project region (Mumbai `ap-south-1`).
