---
name: supabase-schema-rls
description: >-
  Use this skill when authoring Supabase PostgreSQL migrations, RLS policies,
  Storage bucket rules, or SSR auth repositories in Milestones 2 and 3.
---

# Supabase Schema & RLS Checklist

1. **Normalized Schema:**
   - Core tables: `profiles`, `properties`, `property_images`, `favorites`, `tour_requests`.
   - Mirror all table shapes in `src/lib/types/domain.ts`.
2. **Row Level Security (RLS):**
   - Enable RLS on every table in `supabase/migrations/`.
   - `profiles`: Users read/update own profile; cannot self-escalate `role` to `admin`.
   - `properties` & `property_images`: Public `SELECT`; `INSERT / UPDATE / DELETE` restricted to `role = 'admin'`.
   - `favorites`: Users can only `SELECT / INSERT / DELETE` where `user_id = auth.uid()`.
   - `tour_requests`: Public/Buyer `INSERT`; Buyer `SELECT` & cancel own rows; `admin` `SELECT` & `UPDATE` all rows.
3. **Storage:**
   - Bucket `property-images`: public read, `admin`-only upload/delete.
4. **Auth & Keys:**
   - Use `@supabase/ssr` for cookie-based Next.js App Router sessions.
   - Never expose service-role keys in `NEXT_PUBLIC_*` variables.
