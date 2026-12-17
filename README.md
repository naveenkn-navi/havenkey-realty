# HavenKey Realty

A full-stack, portfolio-grade **Luxury Real Estate** web application built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Leaflet + OpenStreetMap**, and **Supabase (PostgreSQL, Auth, RLS, Storage)**.

Designed for Indian luxury real estate (`INR Lakhs / Crores`, `2 BHK / 3 BHK / 4 BHK`, `Sq. Ft.`) with a **Classic Navy (`#0F172A`)**, **Crisp White**, and **Slate Blue (`#2563EB`)** editorial interface.

---

## Key Features

### Public & Buyer Experience
- **Editorial Home Page (`/`):** Full-bleed hero search (`Buy / Executive Rent`, city/locality, property type, INR budget), market trust bar, featured residences, architectural styles, and premier city cards.
- **Filterable Listings & Split-Screen Map (`/listings`):**
  - URL-synced filters (`Buy/Rent`, City, BHK, Budget, Property Type, Status, Min Sq. Ft., Amenities, Sort).
  - **Split View (default on desktop)** with scrollable cards + sticky **Leaflet Map** featuring custom `₹` price-pill markers and card-to-pin hover synchronization.
  - **Grid View**, **Full Map View**, and a mobile floating **Show Map / Show List** toggle.
- **Property Details (`/properties/[slug]`):**
  - 5-photo **Bento Gallery** + full-screen keyboard-navigable lightbox (swipeable carousel on mobile).
  - Interactive **INR Home Loan & EMI Calculator** with live down payment, interest rate, tenure sliders, and stacked breakdown bar (Loan EMI, Property Tax, Society Maintenance, Insurance).
  - **Schedule a Private Viewing** form (`In-Person` / `Video Tour`) validated with `react-hook-form` + `zod` and persisted to Supabase `tour_requests`.
- **Saved Favorites (`/favorites`) & My Tours (`/tours`):** Synced to Supabase PostgreSQL when signed in (with `localStorage` fallback for guests) and ability to cancel pending tour requests.

### Role-Based Auth & Agent/Admin CRM
- **1-Click Demo Logins (`/auth`):** Instant **Demo Buyer** and **Demo Admin** login buttons alongside standard email/password authentication.
- **Admin Dashboard (`/admin`):** Server-side middleware + layout role guard (`role === 'admin'`), KPI summary cards, recent tour inquiries queue, and city inventory breakdown.
- **Listings Manager (`/admin/listings`):** Searchable inventory table, inline status & featured toggles, delete confirmation, **Click-to-Pin Leaflet Coordinate Picker**, and **Supabase Storage** multi-image uploader (`property-images` bucket).
- **Leads & Tour Manager (`/admin/leads`):** Status filter tabs, buyer contact details, workflow actions (`Confirm`, `Mark Completed`, `Cancel`), and editable advisor notes.

---

## Demo Credentials

Use the **1-Click Demo Login** buttons on `/auth`, or sign in manually:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Private Buyer (`user`)** | `buyer@havenkey.demo` | `HavenKeyDemo!2026` | Saved Favorites (`/favorites`), My Tours (`/tours`) |
| **Principal Advisor (`admin`)** | `admin@havenkey.demo` | `HavenKeyAdmin!2026` | Full Agent/Admin CRM (`/admin`, Listings CRUD, Leads) |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4, `shadcn/ui`-style primitives, `lucide-react`, `sonner`
- **Maps:** Leaflet + `react-leaflet` (loaded dynamically with `ssr: false`) + CartoDB Voyager / OpenStreetMap tiles
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Backend:** Supabase PostgreSQL, Row Level Security (RLS), `@supabase/ssr` Auth, Supabase Storage

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env.local` from `.env.example`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   ```

3. **Run Supabase SQL migrations & seed data:**
   In your Supabase Dashboard -> **SQL Editor**, run in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/seed.sql`
   3. `supabase/demo_users.sql`

4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## Vercel Deployment

1. Import this repository into [Vercel](https://vercel.com/new).
2. Add the same two environment variables in **Project Settings -> Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Deploy!
