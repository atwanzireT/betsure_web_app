import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
export default function StatusBadge({ value }: { value: any }) {
  const v = String(value || '').toLowerCase();
  let cls = 'badge';
  let Icon = Clock3;
  if (['active', 'paid', 'subscribed', 'trial', 'true', 'won'].includes(v)) { cls += ' green'; Icon = CheckCircle2; }
  if (['expired', 'failed', 'inactive', 'false', 'lost'].includes(v)) { cls += ' red'; Icon = XCircle; }
  if (['pending', 'free'].includes(v)) cls += ' amber';
  return <span className={cls}><Icon size={13} />{String(value ?? '')}</span>;
}
