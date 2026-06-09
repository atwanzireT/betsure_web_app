# BetSure Admin PWA

A modern responsive Next.js admin PWA for BetSure, connected to Supabase.

## What's fixed in this build

- Responsive admin layout for mobile, tablet, and desktop
- Modern UI with Lucide icons
- Login uses `public.users` table only
- Passwords are verified with PostgreSQL `crypt()` through `verify_user_login`
- No `bcryptjs` dependency is required
- Admin accounts are identified with `role`: `user`, `admin`, or `super_admin`
- Clean `package-lock.json` generated from the public npm registry

## Required Supabase setup

Run this SQL file in Supabase SQL Editor before logging in:

```text
db/2026-06-09-secure-users-login.sql
```

It will:

- Enable `pgcrypto`
- Add/fix the `role` column
- Convert old `local_user:password` and `local_admin:password` values to encrypted bcrypt hashes
- Create `public.verify_user_login(login_input, password_input)`
- Create/update this super admin account:

```text
Email: kelvisfauza@gmail.com
Password: Kusa2019
Role: super_admin
```

## Environment variables

Create `.env.local` from `.env.local.example` and include:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

`SUPABASE_SERVICE_ROLE_KEY` must stay server-side. Do not expose it in client code.

## Local setup

```bash
npm config set registry https://registry.npmjs.org/
npm install
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Build check

```bash
npm run build
```

This recreated package was build-tested successfully.
