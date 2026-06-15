'use client';
import { useEffect, useMemo, useState } from 'react';
import { Database, Eye, Plus, RefreshCcw, Trash2, X } from 'lucide-react';
import AdminLayout from './AdminLayout';
import StatusBadge from './StatusBadge';
import { add, list, remove } from '../lib/supabase';

type Field = { name: string; type?: string; placeholder?: string; required?: boolean; defaultValue?: string | number | boolean; options?: { label: string; value: string | number | boolean }[] };
type LookupOption = { id: string | number; label: string };
type LookupConfig = { table: string; order?: string; label: (row: any) => string };

type Props = {
  title: string;
  subtitle: string;
  table: string;
  columns: string[];
  fields: Field[];
  order?: string;
};

const lookupConfigs: Record<string, LookupConfig> = {
  user_id: { table: 'users', order: 'username', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  created_by: { table: 'users', order: 'username', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  referrer_id: { table: 'users', order: 'username', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  referred_user_id: { table: 'users', order: 'username', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  category_id: { table: 'tip_categories', order: 'sort_order', label: r => `${r.name || 'Category'} (#${r.id})` },
  plan_id: { table: 'subscription_plans', order: 'name', label: r => `${r.name || 'Plan'} - UGX ${r.amount_ugx ?? 0} (#${r.id})` },
  payment_id: { table: 'payments', order: 'id', label: r => `${r.payment_reference || r.phone_number || `Payment #${r.id}`} - UGX ${r.amount_ugx ?? 0}` },
  partner_id: { table: 'revenue_share_partners', order: 'name', label: r => `${r.name || r.email || 'Partner'} (#${r.id})` },
  bet_slip_id: { table: 'bet_slips', order: 'id', label: r => `${r.booking_code || 'Bet Slip'} - ${r.betting_company || 'Company'} (#${r.id})` },
};

function isBadgeValue(value: any) {
  if (typeof value === 'boolean') return true;
  const normalized = String(value ?? '').toLowerCase();
  return ['active', 'inactive', 'paid', 'pending', 'failed', 'won', 'lost', 'subscribed', 'trial', 'expired', 'true', 'false', 'free'].includes(normalized);
}

function formatLabel(label: string) {
  return label.replaceAll('_', ' ');
}

function optionValue(value: any) {
  if (value === null || value === undefined) return '';
  return String(value);
}

function localDateTimeValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function localDateValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function CrudPage({ title, subtitle, table, columns, fields, order = 'id' }: Props) {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [lookups, setLookups] = useState<Record<string, LookupOption[]>>({});

  const lookupFields = useMemo(() => Array.from(new Set([...fields.map(f => f.name), ...columns].filter(name => lookupConfigs[name]))), [fields, columns]);
  const previewColumns = useMemo(() => columns.filter(c => !['id', 'created_at', 'updated_at'].includes(c)).slice(0, 3), [columns]);

  function displayValue(name: string, value: any) {
    const option = lookups[name]?.find(o => optionValue(o.id) === optionValue(value));
    if (option) return option.label;
    return value;
  }

  function cellValue(name: string, value: any) {
    const shown = displayValue(name, value);
    if (isBadgeValue(shown)) return <StatusBadge value={String(shown)} />;
    return String(shown ?? '');
  }

  async function load() {
    try {
      setLoading(true);
      setRows(await list(table, order, false));
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadLookups() {
    const next: Record<string, LookupOption[]> = {};
    await Promise.all(lookupFields.map(async name => {
      const cfg = lookupConfigs[name];
      try {
        const data = await list(cfg.table, cfg.order || 'id', true);
        next[name] = data.map((row: any) => ({ id: row.id, label: cfg.label(row) }));
      } catch {
        next[name] = [];
      }
    }));
    setLookups(next);
  }

  useEffect(() => { load(); }, []);
  useEffect(() => { if (lookupFields.length) loadLookups(); }, [lookupFields.join('|')]);

  function defaultFieldValue(f: Field) {
    if (form[f.name] !== undefined) return form[f.name];
    if (f.defaultValue === 'now' && f.type === 'datetime-local') return localDateTimeValue();
    if (f.defaultValue === 'today' && f.type === 'date') return localDateValue();
    return f.defaultValue;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const row: any = {};
      fields.forEach(f => {
        let v = defaultFieldValue(f);
        if (v === '' || v === undefined) return;
        if (f.type === 'number') v = Number(v);
        if (f.type === 'checkbox') v = !!v;
        row[f.name] = v;
      });
      await add(table, row);
      setForm({});
      setMsg('Saved successfully');
      setFormOpen(false);
      load();
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  async function del(id: any) {
    if (!confirm('Delete this record?')) return;
    try {
      await remove(table, id);
      setSelected(null);
      load();
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  function renderField(f: Field) {
    const fieldValue = defaultFieldValue(f) ?? '';

    if (lookupConfigs[f.name]) {
      return <select className="input" value={fieldValue === true || fieldValue === false ? String(fieldValue) : fieldValue} required={f.required} onChange={e => setForm({ ...form, [f.name]: e.currentTarget.value })}>
        <option value="">Select {formatLabel(f.name)}</option>
        {(lookups[f.name] || []).map(option => <option key={String(option.id)} value={optionValue(option.id)}>{option.label}</option>)}
      </select>;
    }
    if (f.options) {
      return <select className="input" value={String(fieldValue)} required={f.required} onChange={e => setForm({ ...form, [f.name]: e.currentTarget.value })}>
        <option value="">Select {formatLabel(f.name)}</option>
        {f.options.map(option => <option key={String(option.value)} value={String(option.value)}>{option.label}</option>)}
      </select>;
    }
    return <input className="input" type={f.type === 'checkbox' ? 'checkbox' : f.type || 'text'} required={f.required} placeholder={f.placeholder || ''} value={f.type === 'checkbox' ? undefined : String(fieldValue)} checked={f.type === 'checkbox' ? !!fieldValue : undefined} onChange={e => setForm({ ...form, [f.name]: f.type === 'checkbox' ? e.currentTarget.checked : e.currentTarget.value })} />;
  }

  return (
    <AdminLayout title={title} subtitle={subtitle}>
      <div className="grid two" style={{ marginBottom: 16 }}>
        <div className="card dataSourceCard"><div className="toolbar" style={{ marginTop: 0 }}><div><p className="eyebrow">CREATE</p><h3>Add record</h3><p className="muted">Open a focused popup form. ID fields use dropdowns where related tables are available.</p></div><button className="btn" onClick={() => setFormOpen(true)}><Plus size={16} /> New record</button></div>{msg && <p className="notice">{msg}</p>}</div>
        <div className="card dataSourceCard"><div className="statIcon"><Database size={21} /></div><h3>{title} data source</h3><p className="muted">Connected to Supabase table/view <b>{table}</b>.</p><p className="muted">Showing {loading ? '...' : rows.length} records. Tap any record to see all details.</p><button className="btn secondary" onClick={() => { load(); loadLookups(); }}><RefreshCcw size={16} /> Refresh data</button></div>
      </div>

      <section className="recordsPanel card"><div className="recordsHeader"><div><p className="eyebrow">RECORDS</p><h3>{title}</h3></div><span className="pill">{loading ? 'Loading...' : `${rows.length} total`}</span></div>{loading ? <div className="emptyState">Loading records...</div> : rows.length === 0 ? <div className="emptyState">No records found.</div> : <div className="recordGrid">{rows.map((r, i) => <article className="recordCard" key={r.id || i} onClick={() => setSelected(r)}><div className="recordTop"><div><span className="recordId">#{r.id ?? i + 1}</span><h4>{String(r.title || r.name || r.username || r.home_team || r.payment_reference || r.booking_code || `${title} record`)}</h4></div><button className="iconBtn" type="button" aria-label="View details"><Eye size={16} /></button></div><div className="recordPreview">{previewColumns.map(c => <div className="previewItem" key={c}><span>{formatLabel(c)}</span><b>{cellValue(c, r[c])}</b></div>)}</div></article>)}</div>}</section>

      {formOpen && <div className="modalBackdrop" role="dialog" aria-modal="true" onClick={() => setFormOpen(false)}><div className="modalCard formModalCard" onClick={e => e.stopPropagation()}><div className="modalHead"><div><p className="eyebrow">CREATE</p><h3>Add {title} record</h3></div><button className="iconBtn" onClick={() => setFormOpen(false)} aria-label="Close"><X size={18} /></button></div><form onSubmit={submit} className="form two modalForm">{fields.map(f => <label className="label" key={f.name}>{formatLabel(f.name)}{renderField(f)}</label>)}<div className="modalActions formSubmitRow"><button className="btn secondary" type="button" onClick={() => setFormOpen(false)}>Cancel</button><button className="btn" type="submit"><Plus size={17} /> Save record</button></div></form></div></div>}

      {selected && <div className="modalBackdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}><div className="modalCard" onClick={e => e.stopPropagation()}><div className="modalHead"><div><p className="eyebrow">DETAILS</p><h3>{String(selected.title || selected.name || selected.username || selected.home_team || selected.booking_code || `${title} record`)}</h3></div><button className="iconBtn" onClick={() => setSelected(null)} aria-label="Close"><X size={18} /></button></div><div className="detailGrid">{columns.map(c => <div className="detailItem" key={c}><span>{formatLabel(c)}</span><b>{cellValue(c, selected[c])}</b></div>)}</div><div className="modalActions">{selected.id && <button className="btn danger" onClick={() => del(selected.id)}><Trash2 size={16} /> Delete</button>}<button className="btn secondary" onClick={() => setSelected(null)}>Close</button></div></div></div>}
    </AdminLayout>
  );
}
