import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const allowedTables = new Set([
  'admin_payment_tracking',
  'admin_users_subscription_status',
  'bet_slips',
  'match_tips',
  'notifications',
  'payments',
  'referrals',
  'subscription_plans',
  'tip_categories',
  'user_subscriptions',
  'users',
  'revenue_share_partners',
]);

function json(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function getAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Server Supabase admin client is not configured.');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function parseTable(req: NextRequest) {
  const table = req.nextUrl.searchParams.get('table') || '';
  if (!allowedTables.has(table)) throw new Error('This table is not available through admin data.');
  return table;
}

function parseOrder(req: NextRequest) {
  const order = req.nextUrl.searchParams.get('order') || 'id';
  if (!/^[A-Za-z0-9_]+$/.test(order)) throw new Error('Invalid order column.');
  return order;
}

function parseId(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) throw new Error('Missing record id.');
  return id;
}

export async function GET(req: NextRequest) {
  try {
    const table = parseTable(req);
    const order = parseOrder(req);
    const ascending = req.nextUrl.searchParams.get('ascending') === 'true';
    const admin = getAdminClient();
    const { data, error } = await admin.from(table).select('*').order(order, { ascending });

    if (error) return json(error.message, 400);
    return NextResponse.json(data || []);
  } catch (e: any) {
    return json(e.message || 'Could not load admin data.', 400);
  }
}

export async function POST(req: NextRequest) {
  try {
    const table = parseTable(req);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json('Invalid record payload.', 400);
    }

    const admin = getAdminClient();
    const { data, error } = await admin.from(table).insert(body).select();

    if (error) return json(error.message, 400);
    return NextResponse.json(data || []);
  } catch (e: any) {
    return json(e.message || 'Could not create admin data.', 400);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const table = parseTable(req);
    const id = parseId(req);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json('Invalid record payload.', 400);
    }

    const admin = getAdminClient();
    const { data, error } = await admin.from(table).update(body).eq('id', id).select();

    if (error) return json(error.message, 400);
    return NextResponse.json(data || []);
  } catch (e: any) {
    return json(e.message || 'Could not update admin data.', 400);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const table = parseTable(req);
    const id = parseId(req);
    const admin = getAdminClient();
    const { error } = await admin.from(table).delete().eq('id', id);

    if (error) return json(error.message, 400);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return json(e.message || 'Could not delete admin data.', 400);
  }
}
