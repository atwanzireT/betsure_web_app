'use client';
import { useEffect, useState } from 'react';
import { CreditCard, Trophy, Users, WalletCards } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { list } from '../../lib/supabase';

export default function Dashboard() {
  const [stats, setStats] = useState({ users: 0, subscribed: 0, payments: 0, tips: 0 });
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const users = await list('admin_users_subscription_status', 'id', false);
        const payments = await list('admin_payment_tracking', 'id', false);
        const tips = await list('match_tips', 'id', false);
        setStats({ users: users.length, subscribed: users.filter((u: any) => u.user_status === 'subscribed').length, payments: payments.length, tips: tips.length });
      } catch (e: any) { setErr(e.message); }
    })();
  }, []);

  const cards = [
    { label: 'Total Users', value: stats.users, icon: Users },
    { label: 'Subscribed', value: stats.subscribed, icon: CreditCard },
    { label: 'Payments', value: stats.payments, icon: WalletCards },
    { label: 'Match Tips', value: stats.tips, icon: Trophy },
  ];

  return (
    <AdminLayout title="Dashboard" subtitle="Live overview from your Supabase database.">
      <section className="hero">
        <span className="pill">Premium workspace</span>
        <h1 style={{ margin: '14px 0 8px' }}>BetSure admin, redesigned for faster decisions.</h1>
        <p style={{ color: '#b9c9db', maxWidth: 760 }}>A modern control center for users, subscriptions, payments, betting tips, categories, slips, and notifications.</p>
      </section>
      {err && <div className="notice">{err}</div>}
      <div className="grid">
        {cards.map(({ label, value, icon: Icon }) => <div className="card stat" key={label}><div className="statIcon"><Icon size={22} /></div><b>{value}</b><span>{label}</span></div>)}
      </div>
    </AdminLayout>
  );
}
