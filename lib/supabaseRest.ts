const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

function headers(extra: Record<string, string> = {}) {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
    ...extra
  };
}

export async function listRows(table: string, order = 'created_at.desc') {
  const res = await fetch(`${url}/rest/v1/${table}?select=*&order=${order}`, { headers: headers(), cache: 'no-store' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createRow(table: string, data: any) {
  const res = await fetch(`${url}/rest/v1/${table}`, { method: 'POST', headers: headers(), body: JSON.stringify(data) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateRow(table: string, id: string | number, data: any) {
  const res = await fetch(`${url}/rest/v1/${table}?id=eq.${id}`, { method: 'PATCH', headers: headers(), body: JSON.stringify(data) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteRow(table: string, id: string | number) {
  const res = await fetch(`${url}/rest/v1/${table}?id=eq.${id}`, { method: 'DELETE', headers: headers() });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
