-- HavenKey Realty — Demo Accounts Setup (Run in Supabase SQL Editor AFTER 001_initial_schema.sql)
-- Creates 1-click Demo Buyer (role='user') and Demo Admin (role='admin') accounts
-- with confirmed emails so 1-click demo login works immediately.

do $$
declare
  buyer_id uuid := '11111111-1111-4111-8111-111111111111';
  admin_id uuid := '22222222-2222-4222-8222-222222222222';
begin
  -- Demo Buyer
  if not exists (select 1 from auth.users where email = 'buyer@havenkey.demo') then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      buyer_id,
      'authenticated',
      'authenticated',
      'buyer@havenkey.demo',
      crypt('HavenKeyDemo!2026', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Rohan Kapoor"}',
      now(), now(), '', '', '', ''
    );
  end if;

  -- Demo Admin / Principal Advisor
  if not exists (select 1 from auth.users where email = 'admin@havenkey.demo') then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      admin_id,
      'authenticated',
      'authenticated',
      'admin@havenkey.demo',
      crypt('HavenKeyAdmin!2026', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Aarav Mehta"}',
      now(), now(), '', '', '', ''
    );
  end if;
end $$;

-- Ensure profiles & admin role are set properly
insert into public.profiles (id, email, full_name, phone, role, title, rera_id)
select id, email, 'Rohan Kapoor', '+91 98200 11223', 'user', 'Private Buyer', null
from auth.users where email = 'buyer@havenkey.demo'
on conflict (id) do update set full_name = excluded.full_name, role = 'user';

insert into public.profiles (id, email, full_name, phone, role, title, rera_id)
select id, email, 'Aarav Mehta', '+91 98201 44510', 'admin', 'Principal Luxury Advisor', 'A51900028412'
from auth.users where email = 'admin@havenkey.demo'
on conflict (id) do update set full_name = excluded.full_name, role = 'admin', title = excluded.title, rera_id = excluded.rera_id;
