import { createClient } from '@supabase/supabase-js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL||'https://fuverjlynahjcgezeofd.supabase.co';
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
export const supabase=createClient(url,key);

async function requestAdminData(path: string, init?: RequestInit) {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message || 'Admin data request failed.');
  }
  return res.json();
}

function adminDataPath(table: string, params: Record<string, string | number | boolean> = {}) {
  const search = new URLSearchParams({ table });
  Object.entries(params).forEach(([name, value]) => search.set(name, String(value)));
  return `/api/admin-data?${search.toString()}`;
}

export async function list(table:string, order='id', ascending=false){
  return requestAdminData(adminDataPath(table, { order, ascending }));
}

export async function add(table:string,row:any){
  await requestAdminData(adminDataPath(table), { method: 'POST', body: JSON.stringify(row) });
}

export async function updateRow(table:string,id:any,row:any){
  await requestAdminData(adminDataPath(table, { id }), { method: 'PATCH', body: JSON.stringify(row) });
}

export async function remove(table:string,id:any){
  await requestAdminData(adminDataPath(table, { id }), { method: 'DELETE' });
}
