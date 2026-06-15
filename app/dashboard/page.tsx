'use client';
import { useEffect, useMemo, useState } from 'react';
import { Bell, CreditCard, DollarSign, Flame, Trophy, Users, WalletCards, Zap } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { list } from '../../lib/supabase';

type DashboardData = {
  users: any[];
  payments: any[];
  tips: any[];
  notifications: any[];
  plans: any[];
  subscriptions: any[];
  categories: any[];
};

const emptyData: DashboardData = { users: [], payments: [], tips: [], notifications: [], plans: [], subscriptions: [], categories: [] };

function money(value: any) {
  return Number(value || 0).toLocaleString();
}

function statusClass(value: any) {
  const normalized = String(value || '').toLowerCase();
  if (normalized.includes('paid') || normalized.includes('success') || normalized === 'active') return 'paid';
  if (normalized.includes('pending')) return 'pending';
  if (normalized.includes('fail') || normalized.includes('lost')) return 'failed';
  if (normalized.includes('free') || normalized.includes('trial')) return 'free';
  return 'active';
}

function formatDate(value: any) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function dayKey(value: any) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function shortDay(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function isActiveSub(row: any) {
  const status = String(row.user_status || row.subscription_status || row.status || '').toLowerCase();
  return row.is_active === true || status.includes('active') || status.includes('subscribed');
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  async function loadDashboard() {
    try {
      setLoading(true);
      setErr('');
      const [users, payments, tips, notifications, plans, subscriptions, categories] = await Promise.all([
        list('admin_users_subscription_status', 'id', false),
        list('admin_payment_tracking', 'id', false),
        list('match_tips', 'id', false),
        list('notifications', 'created_at', false),
        list('subscription_plans', 'id', true),
        list('user_subscriptions', 'id', false),
        list('tip_categories', 'id', true),
      ]);
      setData({ users, payments, tips, notifications, plans, subscriptions, categories });
    } catch (e: any) {
      setErr(e.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDashboard(); }, []);

  const stats = useMemo(() => {
    const revenue = data.payments.reduce((sum: number, p: any) => sum + Number(p.amount_ugx || p.amount || 0), 0);
    const pending = data.payments.filter((p: any) => String(p.status || '').toLowerCase().includes('pending')).length;
    const subscribed = data.users.filter(isActiveSub).length || data.subscriptions.filter(s => s.is_active).length;
    return { users: data.users.length, subscribed, revenue, pending, tips: data.tips.length };
  }, [data]);

  const revenueSeries = useMemo(() => {
    const totals = new Map<string, number>();
    data.payments.forEach((p: any) => {
      const key = dayKey(p.paid_at || p.created_at);
      totals.set(key, (totals.get(key) || 0) + Number(p.amount_ugx || p.amount || 0));
    });
    return Array.from(totals.entries()).sort(([a], [b]) => a.localeCompare(b)).slice(-31).map(([date, total]) => ({ date, total }));
  }, [data.payments]);

  const chart = useMemo(() => {
    const width = 560;
    const height = 220;
    if (!revenueSeries.length) return { path: '', area: '', max: 0, labels: [] as string[] };
    const max = Math.max(...revenueSeries.map(p => p.total), 1);
    const points = revenueSeries.map((point, index) => {
      const x = revenueSeries.length === 1 ? width : (index / (revenueSeries.length - 1)) * width;
      const y = height - (point.total / max) * (height - 28) - 8;
      return { x, y };
    });
    const path = points.map((p, index) => `${index === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const area = `${path} L ${width} 240 L 0 240 Z`;
    const labels = revenueSeries.filter((_, index) => index === 0 || index === revenueSeries.length - 1 || index % Math.ceil(revenueSeries.length / 5) === 0).map(p => shortDay(p.date));
    return { path, area, max, labels };
  }, [revenueSeries]);

  const planRows = useMemo(() => {
    const counts = new Map<string, number>();
    data.users.filter(isActiveSub).forEach((u: any) => {
      const plan = String(u.subscription_plan || u.plan_name || u.account_type || 'Active').trim() || 'Active';
      counts.set(plan, (counts.get(plan) || 0) + 1);
    });
    data.subscriptions.filter(s => s.is_active).forEach((s: any) => {
      if (counts.size) return;
      const plan = data.plans.find(p => String(p.id) === String(s.plan_id));
      const name = plan?.name || `Plan #${s.plan_id}`;
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count], index) => ({ name, count, color: ['purple', 'orange', 'pink', 'violet'][index % 4] }));
  }, [data.users, data.subscriptions, data.plans]);

  const categoryName = (id: any) => data.categories.find((c: any) => String(c.id) === String(id))?.name || (id ? `Category #${id}` : '-');

  const statCards = [
    { label: 'Total Users', value: stats.users.toLocaleString(), icon: Users, tone: 'purple' },
    { label: 'Active Subscriptions', value: stats.subscribed.toLocaleString(), icon: Trophy, tone: 'orange' },
    { label: 'Total Revenue (UGX)', value: money(stats.revenue), icon: DollarSign, tone: 'pink' },
    { label: 'Pending Payments', value: stats.pending.toLocaleString(), icon: CreditCard, tone: 'gradient' },
    { label: 'Tips Published', value: stats.tips.toLocaleString(), icon: Zap, tone: 'violet' },
  ];

  return <AdminLayout title="Dashboard" subtitle="Live database overview from Supabase.">
    {err && <div className="notice error">{err}</div>}
    <section className="statsGrid dashboardStats">{statCards.map(({ label, value, icon: Icon, tone }) => <div className="dashStat card" key={label}><div><span>{label}</span><b>{loading ? '...' : value}</b><small>Live <em>from database</em></small></div><div className={`dashIcon ${tone}`}><Icon size={28} /></div></div>)}</section>
    <section className="dashboardGrid">
      <div className="card chartCard revenueCard"><div className="cardHead"><h3>Revenue Overview</h3><button className="btn secondary compact" onClick={loadDashboard}>Refresh</button></div>{revenueSeries.length ? <><div className="chartWrap"><div className="yAxis"><span>{money(chart.max)}</span><span>{money(chart.max * .8)}</span><span>{money(chart.max * .6)}</span><span>{money(chart.max * .4)}</span><span>{money(chart.max * .2)}</span><span>0</span></div><svg viewBox="0 0 560 240" className="revenueSvg" preserveAspectRatio="none"><defs><linearGradient id="areaPurple" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="rgba(124,58,237,.72)"/><stop offset="100%" stopColor="rgba(124,58,237,0)"/></linearGradient></defs><path d={chart.area} fill="url(#areaPurple)" /><path d={chart.path} fill="none" stroke="#8b5cf6" strokeWidth="4" strokeLinecap="round" /></svg></div><div className="xAxis">{chart.labels.map(label => <span key={label}>{label}</span>)}</div></> : <div className="emptyState">No payment revenue records found.</div>}</div>
      <div className="card subscriptionCard"><h3>Subscription Overview</h3>{planRows.length ? <div className="donutArea"><div className="donut"><div><b>{stats.subscribed.toLocaleString()}</b><span>Active</span></div></div><div className="legend">{planRows.map(row => <div key={row.name}><i className={row.color}/><span>{row.name}<small>{row.count} ({Math.round(row.count / Math.max(stats.subscribed, 1) * 100)}%)</small></span></div>)}</div></div> : <div className="emptyState">No active subscription records found.</div>}</div>
      <div className="card notificationsCard"><div className="cardHead"><h3>Recent Notifications</h3><a href="/notifications">View All</a></div>{data.notifications.length ? data.notifications.slice(0, 5).map((n: any) => <div className="notificationRow" key={n.id || n.created_at}><div className="miniIcon purple"><Bell size={18}/></div><div><b>{n.title || 'Notification'}</b><span>{n.message || n.body || '-'}</span></div><time>{formatDate(n.created_at)}</time></div>) : <div className="emptyState">No notifications found.</div>}</div>
    </section>
    <section className="bottomGrid"><div className="card tablePanel"><div className="cardHead"><h3>Latest Payments</h3><a href="/payments">View All</a></div><table className="miniTable"><thead><tr><th>ID</th><th>User</th><th>Plan</th><th>Amount (UGX)</th><th>Method</th><th>Status</th><th>Date</th></tr></thead><tbody>{data.payments.slice(0, 8).map((p: any) => <tr key={p.id || p.payment_reference}><td>{p.payment_reference || `#${p.id}`}</td><td>{p.phone_number || p.user_phone || p.email || p.user_id || '-'}</td><td>{p.plan_name || p.subscription_plan || p.plan_id || '-'}</td><td>{money(p.amount_ugx || p.amount)}</td><td>{p.method || p.payment_method || '-'}</td><td><span className={`statusPill ${statusClass(p.status)}`}>{p.status || '-'}</span></td><td>{formatDate(p.paid_at || p.created_at)}</td></tr>)}</tbody></table>{!data.payments.length && <div className="emptyState">No payment records found.</div>}</div><div className="card tablePanel"><div className="cardHead"><h3>Latest Tips</h3><a href="/tips">View All</a></div><table className="miniTable"><thead><tr><th>Match</th><th>Prediction</th><th>Odds</th><th>Category</th><th>Status</th></tr></thead><tbody>{data.tips.slice(0, 8).map((t: any) => <tr key={t.id}><td>{t.match_name || t.title || `${t.home_team || '-'} vs ${t.away_team || '-'}`}</td><td>{t.prediction || '-'}</td><td>{t.odds || '-'}</td><td><span className="categoryPill">{categoryName(t.category_id)}</span></td><td><span className={`statusPill ${statusClass(t.result_status || (t.is_active ? 'active' : 'inactive'))}`}>{t.result_status || (t.is_active ? 'Active' : 'Inactive')}</span></td></tr>)}</tbody></table>{!data.tips.length && <div className="emptyState">No tip records found.</div>}</div></section>
  </AdminLayout>;
}
