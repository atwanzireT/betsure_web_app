'use client';
import { useEffect, useMemo, useState } from 'react';
import { Eye, RefreshCcw, X } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import { list, updateRow } from '../../lib/supabase';

const cols = ['id', 'username', 'email', 'phone_number', 'account_type', 'user_status', 'is_active', 'trial_ends_at', 'subscription_ends_at', 'created_at'];
const previewCols = ['email', 'account_type', 'user_status'];
const label = (v: string) => v.replaceAll('_', ' ');

function value(v: any, key?: string) {
  if (['user_status', 'is_active'].includes(key || '') || typeof v === 'boolean') return <StatusBadge value={String(v)} />;
  return String(v ?? '');
}

export default function Users() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [selected, setSelected] = useState<any | null>(null);

  async function load() {
    try {
      setRows((await list('admin_users_subscription_status', 'id', false)).map((u: any) => ({ ...u, account_type: u.is_super_admin ? 'super_admin' : u.is_admin ? 'admin' : 'user' })));
    } catch (e: any) { setMsg(e.message); }
  }

  useEffect(() => { load(); }, []);

  async function toggle(u: any) {
    try {
      await updateRow('users', u.id, { is_active: !u.is_active });
      setSelected(null);
      load();
    } catch (e: any) { setMsg(e.message); }
  }

  const activeCount = useMemo(() => rows.filter(r => r.is_active).length, [rows]);

  return (
    <AdminLayout title="Users" subtitle="Uses admin_users_subscription_status view and updates users.is_active.">
      {msg && <div className="notice">{msg}</div>}
      <section className="recordsPanel card">
        <div className="recordsHeader">
          <div><p className="eyebrow">USER DIRECTORY</p><h3>Registered users</h3><p className="muted">{activeCount} active of {rows.length} total</p></div>
          <button className="btn secondary compact" onClick={load}><RefreshCcw size={16} /> Refresh</button>
        </div>
        {rows.length === 0 ? <div className="emptyState">No users found.</div> : (
          <div className="recordGrid">
            {rows.map(u => (
              <article className="recordCard" key={u.id} onClick={() => setSelected(u)}>
                <div className="recordTop">
                  <div><span className="recordId">#{u.id}</span><h4>{u.username || u.email || 'User'}</h4></div>
                  <button className="iconBtn" type="button" aria-label="View details"><Eye size={16} /></button>
                </div>
                <div className="recordPreview">
                  {previewCols.map(c => <div className="previewItem" key={c}><span>{label(c)}</span><b>{value(u[c], c)}</b></div>)}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div className="modalBackdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modalCard" onClick={e => e.stopPropagation()}>
            <div className="modalHead">
              <div><p className="eyebrow">USER DETAILS</p><h3>{selected.username || selected.email || 'User'}</h3></div>
              <button className="iconBtn" onClick={() => setSelected(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <div className="detailGrid">{cols.map(c => <div className="detailItem" key={c}><span>{label(c)}</span><b>{value(selected[c], c)}</b></div>)}</div>
            <div className="modalActions">
              <button className="btn" onClick={() => toggle(selected)}>{selected.is_active ? 'Disable user' : 'Enable user'}</button>
              <button className="btn secondary" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
