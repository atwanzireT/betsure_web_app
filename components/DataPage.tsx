'use client';
import { useEffect, useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import { createRow, deleteRow, listRows, updateRow } from '@/lib/supabaseRest';

type Field = { name:string; label:string; type?:string; required?:boolean; textarea?:boolean; readonly?:boolean };
type LookupOption = { id: string | number; label: string };
type LookupConfig = { table: string; order?: string; label: (row: any) => string };

const lookupConfigs: Record<string, LookupConfig> = {
  user_id: { table: 'users', order: 'username.asc', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  created_by: { table: 'users', order: 'username.asc', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  referrer_id: { table: 'users', order: 'username.asc', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  referred_user_id: { table: 'users', order: 'username.asc', label: r => `${r.username || r.email || r.phone_number || 'User'} (#${r.id})` },
  category_id: { table: 'tip_categories', order: 'sort_order.asc', label: r => `${r.name || 'Category'} (#${r.id})` },
  plan_id: { table: 'subscription_plans', order: 'name.asc', label: r => `${r.name || 'Plan'} - UGX ${r.amount_ugx ?? 0} (#${r.id})` },
  payment_id: { table: 'payments', order: 'id.desc', label: r => `${r.payment_reference || r.phone_number || `Payment #${r.id}`} - UGX ${r.amount_ugx ?? 0}` },
  partner_id: { table: 'revenue_share_partners', order: 'name.asc', label: r => `${r.name || r.email || 'Partner'} (#${r.id})` },
};

const optionValue = (value:any) => value === null || value === undefined ? '' : String(value);
const fieldLabel = (value:string) => value.replaceAll('_',' ');

export default function DataPage({ title, table, fields, order='created_at.desc' }:{title:string;table:string;fields:Field[];order?:string}){
  const [rows,setRows]=useState<any[]>([]);
  const [form,setForm]=useState<any>({});
  const [editId,setEditId]=useState<any>(null);
  const [msg,setMsg]=useState('');
  const [err,setErr]=useState('');
  const [formOpen,setFormOpen]=useState(false);
  const [lookups,setLookups]=useState<Record<string,LookupOption[]>>({});

  const lookupFields = useMemo(() => fields.map(f => f.name).filter(name => lookupConfigs[name]), [fields]);

  async function load(){ try{ setRows(await listRows(table,order)); }catch(e:any){ setErr(e.message); } }
  async function loadLookups(){
    const next: Record<string,LookupOption[]> = {};
    await Promise.all(lookupFields.map(async name => {
      const cfg = lookupConfigs[name];
      try {
        const data = await listRows(cfg.table, cfg.order || 'id.asc');
        next[name] = data.map((row:any) => ({ id: row.id, label: cfg.label(row) }));
      } catch {
        next[name] = [];
      }
    }));
    setLookups(next);
  }

  useEffect(()=>{load();},[]);
  useEffect(()=>{ if(lookupFields.length) loadLookups(); },[lookupFields.join('|')]);

  function change(name:string,value:string,type?:string){ setForm({...form,[name]: type==='number' && value!=='' ? Number(value): value}); }
  function openCreate(){ setForm({}); setEditId(null); setFormOpen(true); }
  function openEdit(row:any){ setForm(row); setEditId(row.id); setFormOpen(true); }
  function display(name:string,value:any){ const option = lookups[name]?.find(o => optionValue(o.id) === optionValue(value)); return option ? option.label : String(value ?? ''); }
  async function save(e:any){ e.preventDefault(); setErr(''); setMsg(''); try{ const clean:any={}; fields.forEach(f=>{ if(!f.readonly && form[f.name]!==undefined && form[f.name]!== '') clean[f.name]=form[f.name]; }); editId ? await updateRow(table,editId,clean) : await createRow(table,clean); setForm({}); setEditId(null); setFormOpen(false); setMsg(editId?'Updated successfully':'Saved successfully'); await load(); }catch(e:any){ setErr(e.message); } }
  async function remove(id:any){ if(!confirm('Delete this record?')) return; try{ await deleteRow(table,id); await load(); }catch(e:any){ setErr(e.message); } }

  function renderInput(f: Field) {
    if (lookupConfigs[f.name]) return <select className="input" value={optionValue(form[f.name])} onChange={e=>change(f.name,e.target.value,f.type)} required={f.required}><option value="">Select {fieldLabel(f.label)}</option>{(lookups[f.name] || []).map(option => <option key={String(option.id)} value={optionValue(option.id)}>{option.label}</option>)}</select>;
    if (f.textarea) return <textarea className="input" value={form[f.name]||''} onChange={e=>change(f.name,e.target.value,f.type)} required={f.required}/>;
    return <input className="input" type={f.type||'text'} value={form[f.name]||''} onChange={e=>change(f.name,e.target.value,f.type)} required={f.required}/>;
  }

  return <AdminLayout>
    <div className="card"><div className="toolbar"><div><h2>{title}</h2><div className="muted">{rows.length} records. Related ID fields open as dropdowns.</div></div><div className="actions"><button className="button" onClick={openCreate}>Add {title}</button><button className="button secondary" onClick={()=>{load();loadLookups();}}>Refresh</button></div></div>{err&&<div className="error">{err}</div>}{msg&&<div className="success">{msg}</div>}</div>
    <br/>
    <div className="card table-wrap responsiveTableWrap"><table className="table responsiveTable"><thead><tr><th>ID</th>{fields.slice(0,6).map(f=><th key={f.name}>{f.label}</th>)}<th>Actions</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td data-label="ID">{row.id}</td>{fields.slice(0,6).map(f=><td key={f.name} data-label={f.label}>{display(f.name,row[f.name])}</td>)}<td data-label="Actions"><button className="button secondary compact" onClick={()=>openEdit(row)}>Edit</button> <button className="button danger compact" onClick={()=>remove(row.id)}>Delete</button></td></tr>)}</tbody></table></div>
    {formOpen&&<div className="modalBackdrop" role="dialog" aria-modal="true" onClick={()=>setFormOpen(false)}><div className="modalCard formModalCard" onClick={e=>e.stopPropagation()}><div className="modalHead"><div><p className="eyebrow">{editId?'EDIT':'CREATE'}</p><h3>{editId?'Update':'Add'} {title}</h3></div><button className="iconBtn" onClick={()=>setFormOpen(false)} aria-label="Close">×</button></div><form onSubmit={save} className="modalForm"><div className="form-grid">{fields.filter(f=>!f.readonly).map(f=><label key={f.name}>{f.label}{renderInput(f)}</label>)}</div><div className="modalActions"><button className="button secondary" type="button" onClick={()=>setFormOpen(false)}>Cancel</button><button className="button" type="submit">{editId?'Update':'Save'} {title}</button></div></form></div></div>}
  </AdminLayout>;
}
