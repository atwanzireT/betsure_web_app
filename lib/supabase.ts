import { createClient } from '@supabase/supabase-js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL||'https://fuverjlynahjcgezeofd.supabase.co';
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
export const supabase=createClient(url,key);
export async function list(table:string, order='id', ascending=false){const {data,error}=await supabase.from(table).select('*').order(order,{ascending}); if(error) throw error; return data||[]}
export async function add(table:string,row:any){const {error}=await supabase.from(table).insert(row); if(error) throw error}
export async function updateRow(table:string,id:any,row:any){const {error}=await supabase.from(table).update(row).eq('id',id); if(error) throw error}
export async function remove(table:string,id:any){const {error}=await supabase.from(table).delete().eq('id',id); if(error) throw error}
