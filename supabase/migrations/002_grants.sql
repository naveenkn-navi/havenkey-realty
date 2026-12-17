-- HavenKey Realty — Table Grants for Supabase anon & authenticated roles
-- RLS policies still enforce row-level access control on every table.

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
