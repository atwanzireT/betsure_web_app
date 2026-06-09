-- BetSure secure users-table login migration
-- Run this once in Supabase SQL Editor.
-- It adds role-based admin identification, converts legacy local_user/local_admin
-- passwords into PostgreSQL bcrypt hashes, and creates the verify_user_login RPC.

create extension if not exists pgcrypto;

alter table public.users
  add column if not exists role text not null default 'user';

alter table public.users
  drop constraint if exists users_role_check;

alter table public.users
  add constraint users_role_check check (role in ('user', 'admin', 'super_admin'));

-- Backfill roles from current flags and legacy password prefixes.
update public.users
set role = case
  when coalesce(is_super_admin, false) = true or password_hash like 'local_admin:%' then 'super_admin'
  when coalesce(is_admin, false) = true then 'admin'
  else 'user'
end;

-- Keep old flags in sync for screens that still display them.
update public.users
set
  is_super_admin = (role = 'super_admin'),
  is_admin = (role in ('admin', 'super_admin'));

-- Convert legacy local_user:plain / local_admin:plain passwords to bcrypt hashes.
update public.users
set password_hash = crypt(split_part(password_hash, ':', 2), gen_salt('bf', 12))
where password_hash like 'local_user:%'
   or password_hash like 'local_admin:%';

-- Convert the old seeded placeholder, if it still exists.
update public.users
set password_hash = crypt('ChangeMeNow123!', gen_salt('bf', 12))
where username = 'admin'
  and password_hash = 'change_this_to_hashed_password';

alter table public.users
  alter column password_hash set not null;

create index if not exists users_lower_email_idx on public.users (lower(email));
create index if not exists users_lower_username_idx on public.users (lower(username));
create index if not exists users_phone_number_idx on public.users (phone_number);
create index if not exists users_role_idx on public.users (role);

-- Safe view for admin UI reads. It never exposes password_hash.
create or replace view public.admin_users_safe as
select
  id,
  username,
  email,
  is_email_verified,
  is_admin,
  is_active,
  trial_started_at,
  trial_ends_at,
  subscription_ends_at,
  created_at,
  auth_user_id,
  phone_number,
  verification_code_expires_at,
  is_super_admin,
  is_phone_verified,
  subscription_plan,
  role
from public.users;

grant select on public.admin_users_safe to anon, authenticated;

-- Login verifier. The app calls this from /api/login with the service role key.
-- Password checking stays inside Postgres, so the app needs no bcryptjs package.
create or replace function public.verify_user_login(
  login_input text,
  password_input text
)
returns table (
  id bigint,
  username varchar,
  email varchar,
  phone_number varchar,
  role text,
  is_admin boolean,
  is_super_admin boolean,
  subscription_plan text
)
language sql
security definer
set search_path = public
as $$
  select
    u.id,
    u.username,
    u.email,
    u.phone_number,
    u.role,
    u.is_admin,
    u.is_super_admin,
    u.subscription_plan
  from public.users u
  where
    u.is_active = true
    and (
      lower(u.email) = lower(trim(login_input))
      or lower(u.username) = lower(trim(login_input))
      or regexp_replace(coalesce(u.phone_number, ''), '[^0-9]', '', 'g') = regexp_replace(trim(login_input), '[^0-9]', '', 'g')
    )
    and u.password_hash = crypt(password_input, u.password_hash)
  limit 1;
$$;

revoke all on function public.verify_user_login(text, text) from public;

-- Create/update your super admin account.
insert into public.users (
  username,
  email,
  password_hash,
  role,
  is_admin,
  is_super_admin,
  is_active,
  is_email_verified,
  subscription_plan,
  created_at
)
values (
  'kelvisfauza',
  'kelvisfauza@gmail.com',
  crypt('Kusa2019', gen_salt('bf', 12)),
  'super_admin',
  true,
  true,
  true,
  true,
  'Lifetime',
  now()
)
on conflict (email)
do update set
  username = excluded.username,
  password_hash = excluded.password_hash,
  role = 'super_admin',
  is_admin = true,
  is_super_admin = true,
  is_active = true,
  is_email_verified = true,
  subscription_plan = 'Lifetime';
