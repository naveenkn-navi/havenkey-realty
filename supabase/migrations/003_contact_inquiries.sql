-- HavenKey Realty — Contact Us Inquiries Table, Grants & RLS
-- Run this in Supabase SQL Editor.

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  inquiry_type text not null default 'buying' check (inquiry_type in ('buying', 'leasing', 'nri_advisory', 'general')),
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.contact_inquiries enable row level security;

create policy "Anyone can submit a contact inquiry"
  on public.contact_inquiries for insert
  with check (true);

create policy "Admins can view contact inquiries"
  on public.contact_inquiries for select
  using (public.is_admin());

create policy "Admins can update contact inquiries"
  on public.contact_inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant insert on public.contact_inquiries to anon, authenticated;
grant select, update on public.contact_inquiries to authenticated;
