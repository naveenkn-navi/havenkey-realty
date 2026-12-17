-- HavenKey Realty — Initial PostgreSQL Schema & Row Level Security (RLS)
-- Run this in Supabase SQL Editor (or via Supabase CLI migrations).

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  title text,
  rera_id text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile row when a new auth.users record is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles RLS
create policy "Public can view advisor profiles and users view own profile"
  on public.profiles for select
  using (role = 'admin' or auth.uid() = id or public.is_admin());

create policy "Users can update own profile without escalating role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- 2. PROPERTIES
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  price bigint not null check (price >= 0),
  listing_type text not null check (listing_type in ('sale', 'rent')),
  property_type text not null check (property_type in ('apartment', 'villa', 'penthouse', 'independent_house', 'townhouse', 'plot')),
  status text not null default 'active' check (status in ('active', 'pending', 'sold')),
  is_featured boolean not null default false,
  bedrooms int not null default 3 check (bedrooms >= 0),
  bathrooms numeric(3,1) not null default 3 check (bathrooms >= 0),
  sqft int not null check (sqft > 0),
  lot_sqft int,
  year_built int not null default 2023,
  parking_spaces int not null default 2,
  maintenance_monthly int not null default 0,
  property_tax_annual int not null default 0,
  facing text not null default 'North',
  furnishing text not null default 'Semi-Furnished' check (furnishing in ('Unfurnished', 'Semi-Furnished', 'Fully Furnished')),
  rera_approved boolean not null default true,
  address_line text not null,
  neighborhood text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  latitude double precision not null,
  longitude double precision not null,
  amenities text[] not null default '{}',
  highlights text[] not null default '{}',
  agent_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_city on public.properties(city);
create index if not exists idx_properties_listing_type on public.properties(listing_type);
create index if not exists idx_properties_status on public.properties(status);

alter table public.properties enable row level security;

create policy "Anyone can view properties"
  on public.properties for select
  using (true);

create policy "Admins can insert properties"
  on public.properties for insert
  with check (public.is_admin());

create policy "Admins can update properties"
  on public.properties for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete properties"
  on public.properties for delete
  using (public.is_admin());

-- 3. PROPERTY IMAGES
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  caption text not null default '',
  sort_order int not null default 1,
  is_primary boolean not null default false
);

create index if not exists idx_property_images_property_id on public.property_images(property_id);

alter table public.property_images enable row level security;

create policy "Anyone can view property images"
  on public.property_images for select
  using (true);

create policy "Admins can manage property images"
  on public.property_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. FAVORITES
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);

create index if not exists idx_favorites_user_id on public.favorites(user_id);

alter table public.favorites enable row level security;

create policy "Users can view own favorites"
  on public.favorites for select
  using (auth.uid() = user_id);

create policy "Users can insert own favorites"
  on public.favorites for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own favorites"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- 5. TOUR REQUESTS
create table if not exists public.tour_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null,
  tour_type text not null default 'in_person' check (tour_type in ('in_person', 'video_chat')),
  preferred_date date not null,
  preferred_time_slot text not null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  agent_notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_tour_requests_user_id on public.tour_requests(user_id);
create index if not exists idx_tour_requests_property_id on public.tour_requests(property_id);

alter table public.tour_requests enable row level security;

create policy "Anyone can submit a tour request"
  on public.tour_requests for insert
  with check (user_id is null or user_id = auth.uid());

create policy "Buyers view own tour requests and admins view all"
  on public.tour_requests for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Buyers can cancel own pending tours and admins can update any"
  on public.tour_requests for update
  using (auth.uid() = user_id or public.is_admin())
  with check (
    public.is_admin()
    or (auth.uid() = user_id and status = 'cancelled')
  );

-- 6. STORAGE BUCKET FOR PROPERTY IMAGES (Milestone 3)
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

create policy "Public read access for property images"
  on storage.objects for select
  using (bucket_id = 'property-images');

create policy "Admins can upload property images"
  on storage.objects for insert
  with check (bucket_id = 'property-images' and public.is_admin());

create policy "Admins can delete property images"
  on storage.objects for delete
  using (bucket_id = 'property-images' and public.is_admin());

-- 7. SCHEMA & TABLE GRANTS (RLS enforces row-level security)
grant usage on schema public to anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant update on public.profiles to authenticated;

grant select on public.properties to anon, authenticated;
grant insert, update, delete on public.properties to authenticated;

grant select on public.property_images to anon, authenticated;
grant insert, update, delete on public.property_images to authenticated;

grant select, insert, delete on public.favorites to authenticated;

grant insert on public.tour_requests to anon, authenticated;
grant select, update on public.tour_requests to authenticated;
