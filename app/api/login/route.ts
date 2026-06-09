import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

type LoginUser = {
  id: number | string;
  username: string | null;
  email: string | null;
  role: 'super_admin' | 'admin' | 'user' | null;
  is_admin: boolean | null;
  is_super_admin: boolean | null;
  subscription_plan: string | null;
  phone_number?: string | null;
};

function getRole(user: LoginUser): 'super_admin' | 'admin' | 'user' {
  if (user.role === 'super_admin' || user.is_super_admin) return 'super_admin';
  if (user.role === 'admin' || user.is_admin) return 'admin';
  return 'user';
}

export async function POST(req: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Server login is not configured. Add SUPABASE_SERVICE_ROLE_KEY to .env.local.',
      },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const identifier = String(body.identifier || '').trim();
  const password = String(body.password || '');

  if (!identifier || !password) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Enter your username, email, or phone number and password.',
      },
      { status: 400 }
    );
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await admin.rpc('verify_user_login', {
    login_input: identifier,
    password_input: password,
  });

  const user = Array.isArray(data) ? (data[0] as LoginUser | undefined) : undefined;

  if (error || !user) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Invalid login credentials.',
      },
      { status: 401 }
    );
  }

  const role = getRole(user);

  return NextResponse.json({
    ok: true,
    user: {
      id: String(user.id),
      username: user.username || undefined,
      email: user.email || `${user.phone_number || user.id}@betsure.local`,
      phoneNumber: user.phone_number || undefined,
      role,
      subscriptionPlan: user.subscription_plan || undefined,
      isActive: true,
    },
  });
}
