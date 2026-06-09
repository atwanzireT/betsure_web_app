'use client';

import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';

type Status = 'pending' | 'won' | 'lost';
type Tip = { id: string; category: string; homeTeam: string; awayTeam: string; prediction: string; odds: number; reason: string; matchDate: string; isPaid: boolean; analysisBy: string; status: Status };
type Plan = { id: string; name: string; amount: number; durationDays: number; isActive: boolean };
type Note = { id: string; title: string; body: string; date: string };
type Payment = { id: string; email: string; plan: string; amount: number; date: string };
type AdminUser = { name: string; email: string; password: string; role: 'admin' };
type AppState = { admin: AdminUser; loggedIn: boolean; tips: Tip[]; plans: Plan[]; notifications: Note[]; payments: Payment[] };

type Tab = 'dashboard' | 'tips' | 'plans' | 'notifications' | 'payments';

const KEY = 'betsure_admin_pwa_v3_premium';
const logo = '/assets/branding/betsure_logo_with_name.png';
const money = (n: number) => `UGX ${Number(n || 0).toLocaleString()}`;
const nowLocal = () => new Date().toISOString().slice(0, 16);
const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

const initialState = (): AppState => ({
  admin: { name: 'Admin', email: 'admin@betsure.com', password: 'admin123', role: 'admin' },
  loggedIn: false,
  tips: [
    { id: uid(), category: 'VIP Odds', homeTeam: 'Arsenal', awayTeam: 'Chelsea', prediction: 'Home Win', odds: 1.85, reason: 'Strong home form and better attacking numbers.', matchDate: new Date(Date.now() + 86400000).toISOString(), isPaid: true, analysisBy: 'Admin', status: 'pending' },
    { id: uid(), category: 'Free Tips', homeTeam: 'KCCA FC', awayTeam: 'Vipers SC', prediction: 'Over 1.5 Goals', odds: 1.55, reason: 'Both teams have scored often in recent fixtures.', matchDate: new Date(Date.now() + 43200000).toISOString(), isPaid: false, analysisBy: 'Admin', status: 'pending' },
    { id: uid(), category: 'Double Chance', homeTeam: 'Real Madrid', awayTeam: 'Sevilla', prediction: '1X', odds: 1.3, reason: 'Safer pick based on squad strength.', matchDate: new Date(Date.now() - 86400000).toISOString(), isPaid: false, analysisBy: 'Admin', status: 'won' }
  ],
  plans: [
    { id: uid(), name: 'Daily VIP', amount: 3000, durationDays: 1, isActive: true },
    { id: uid(), name: 'Weekly VIP', amount: 15000, durationDays: 7, isActive: true },
    { id: uid(), name: 'Monthly VIP', amount: 50000, durationDays: 30, isActive: true }
  ],
  notifications: [{ id: uid(), title: 'Welcome', body: 'BetSure premium admin PWA is ready for management.', date: new Date().toISOString() }],
  payments: []
});

export default function AdminApp() {
  const [state, setState] = useState<AppState | null>(null);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    setState(saved ? JSON.parse(saved) : initialState());
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);

  useEffect(() => { if (state) localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 2500); return () => clearTimeout(timer); }, [toast]);

  const totals = useMemo(() => {
    const tips = state?.tips || [];
    const payments = state?.payments || [];
    return {
      totalTips: tips.length,
      won: tips.filter(t => t.status === 'won').length,
      lost: tips.filter(t => t.status === 'lost').length,
      pending: tips.filter(t => t.status === 'pending').length,
      vip: tips.filter(t => t.isPaid).length,
      revenue: payments.reduce((sum, p) => sum + p.amount, 0)
    };
  }, [state]);

  if (!state) return null;

  function update(mutator: (current: AppState) => AppState) { setState(current => current ? mutator(current) : current); }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get('email') === state!.admin.email && form.get('password') === state!.admin.password) {
      update(current => ({ ...current, loggedIn: true }));
      setTab('dashboard');
      setToast('Admin logged in');
      return;
    }
    setToast('Wrong admin email or password');
  }

  function logout() { update(current => ({ ...current, loggedIn: false })); }

  function addTip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const tip: Tip = {
      id: uid(),
      category: String(form.category),
      homeTeam: String(form.homeTeam),
      awayTeam: String(form.awayTeam),
      prediction: String(form.prediction),
      odds: Number(form.odds),
      reason: String(form.reason || ''),
      matchDate: new Date(String(form.matchDate)).toISOString(),
      isPaid: String(form.isPaid) === 'true',
      analysisBy: state!.admin.name,
      status: 'pending'
    };
    update(current => ({ ...current, tips: [tip, ...current.tips] }));
    event.currentTarget.reset();
    setToast('Tip saved');
  }

  function addPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const plan: Plan = { id: uid(), name: String(form.name), amount: Number(form.amount), durationDays: Number(form.durationDays), isActive: true };
    update(current => ({ ...current, plans: [plan, ...current.plans] }));
    event.currentTarget.reset();
    setToast('Plan saved');
  }

  function sendNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const note: Note = { id: uid(), title: String(form.title), body: String(form.body), date: new Date().toISOString() };
    update(current => ({ ...current, notifications: [note, ...current.notifications] }));
    event.currentTarget.reset();
    setToast('Notification saved');
  }

  function setTipStatus(id: string, status: Status) { update(current => ({ ...current, tips: current.tips.map(t => t.id === id ? { ...t, status } : t) })); }
  function deleteTip(id: string) { update(current => ({ ...current, tips: current.tips.filter(t => t.id !== id) })); }
  function togglePlan(id: string) { update(current => ({ ...current, plans: current.plans.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p) })); }
  function deletePlan(id: string) { update(current => ({ ...current, plans: current.plans.filter(p => p.id !== id) })); }

  function recordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const payment: Payment = { id: uid(), email: String(form.email), plan: String(form.plan), amount: Number(form.amount), date: new Date().toISOString() };
    update(current => ({ ...current, payments: [payment, ...current.payments] }));
    event.currentTarget.reset();
    setToast('Payment recorded');
  }

  if (!state.loggedIn) return <Login onLogin={login} />;

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand premium-brand"><img src={logo} alt="BetSure logo" /><div><h1>BetSure</h1><p>Premium Admin</p></div></div>
        <nav className="sideNav">
          {(['dashboard', 'tips', 'plans', 'notifications', 'payments'] as Tab[]).map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}><span>{navIcon(item)}</span>{label(item)}</button>)}
        </nav>
        <div className="adminMini"><span className="avatar">A</span><div><b>{state.admin.name}</b><p>Administrator</p></div></div>
      </aside>

      <section className="workspace">
        <header className="pageTop">
          <div><p className="eyebrow">ADMIN ONLY PWA</p><h1>{label(tab)}</h1><span className="muted">Control betting tips, subscriptions, notifications and payment records.</span></div>
          <div className="topActions"><span className="liveBadge"><i /> Live console</span><button className="danger soft" onClick={logout}>Logout</button></div>
        </header>

        <section className="heroPanel">
          <div><span className="pill gold">Premium dashboard</span><h2>Manage BetSure with speed, clarity and confidence.</h2><p>Modern admin interface with polished cards, clean data tables, responsive layout, installable PWA shell and offline-ready assets.</p></div>
          <div className="heroMetric"><span>Recorded Revenue</span><strong>{money(totals.revenue)}</strong><small>{totals.vip} VIP tips currently available</small></div>
        </section>

        {tab === 'dashboard' && <Dashboard totals={totals} tips={state.tips} />}
        {tab === 'tips' && <Tips tips={state.tips} addTip={addTip} setTipStatus={setTipStatus} deleteTip={deleteTip} />}
        {tab === 'plans' && <Plans plans={state.plans} addPlan={addPlan} togglePlan={togglePlan} deletePlan={deletePlan} />}
        {tab === 'notifications' && <Notifications notifications={state.notifications} sendNote={sendNote} />}
        {tab === 'payments' && <Payments payments={state.payments} plans={state.plans} recordPayment={recordPayment} />}
        <div className="footer">BetSure / Daily Sure Wins • Admin-only Next.js PWA • Premium UI</div>
      </section>
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}

function label(tab: Tab) { return ({ dashboard: 'Dashboard', tips: 'Tips Manager', plans: 'VIP Plans', notifications: 'Notifications', payments: 'Payments' } as Record<Tab, string>)[tab]; }
function navIcon(tab: Tab) { return ({ dashboard: '◈', tips: '✓', plans: '◆', notifications: '✦', payments: '₦' } as Record<Tab, string>)[tab]; }

function Login({ onLogin }: { onLogin: (event: FormEvent<HTMLFormElement>) => void }) {
  return <section className="loginPage"><div className="loginGlow" /><div className="loginGrid"><div className="loginCopy"><span className="pill gold">BetSure Premium Admin</span><h1>Professional betting tips management, redesigned for modern admins.</h1><p>Admin-only PWA with a refined dashboard, premium dark theme, fast workflows and responsive screens.</p><div className="loginStats"><div><b>100%</b><span>Admin only</span></div><div><b>PWA</b><span>Installable</span></div><div><b>VIP</b><span>Plan control</span></div></div></div><div className="loginCard"><div className="brand"><img src={logo} alt="BetSure logo" /><div><h2>Welcome back</h2><p>Restricted admin access</p></div></div><form className="form" onSubmit={onLogin}><label>Email<input className="input" name="email" type="email" placeholder="admin@betsure.com" required /></label><label>Password<input className="input" name="password" type="password" placeholder="admin123" required /></label><button className="primaryBtn">Login as Admin</button><p className="hint">Demo admin: admin@betsure.com / admin123</p></form></div></div></section>;
}

function Dashboard({ totals, tips }: { totals: { totalTips: number; won: number; lost: number; pending: number; vip: number; revenue: number }; tips: Tip[] }) {
  return <div className="dashboardStack"><div className="statsGrid"><Stat title="Total tips" value={String(totals.totalTips)} note="All predictions" /><Stat title="Won tips" value={String(totals.won)} note="Successful picks" tone="success" /><Stat title="Pending" value={String(totals.pending)} note="Awaiting results" tone="warning" /><Stat title="VIP tips" value={String(totals.vip)} note="Paid content" tone="gold" /><Stat title="Revenue" value={money(totals.revenue)} note="Recorded manually" /></div><section className="contentGrid"><div className="card large"><div className="sectionHead"><div><p className="eyebrow">Recent market</p><h2>Latest Tips</h2></div><span className="pill">{tips.length} tips</span></div><div className="tipList">{tips.slice(0, 5).map(t => <article className="tipCard" key={t.id}><div><span className={`chip ${t.isPaid ? 'vip' : ''}`}>{t.isPaid ? 'VIP' : 'FREE'}</span><h3>{t.homeTeam} vs {t.awayTeam}</h3><p>{t.prediction} • Odds {t.odds}</p></div><span className={`status status-${t.status}`}>{t.status}</span></article>)}</div></div><div className="card"><p className="eyebrow">PWA status</p><h2>Install-ready</h2><p className="muted">The app includes a web manifest, service worker and responsive shell for phone, tablet and desktop admin use.</p><div className="qualityList"><span>✓ Premium dark interface</span><span>✓ Offline app shell</span><span>✓ Local storage demo data</span></div></div></section></div>;
}

function Stat({ title, value, note, tone = '' }: { title: string; value: string; note: string; tone?: string }) {
  return <div className={`card stat ${tone}`}><span>{title}</span><h2>{value}</h2><p>{note}</p></div>;
}


function FormModal({ title, eyebrow, onClose, children }: { title: string; eyebrow: string; onClose: () => void; children: ReactNode }) {
  return <div className="modalBackdrop" role="dialog" aria-modal="true" onClick={onClose}><div className="modalCard formModalCard" onClick={e => e.stopPropagation()}><div className="modalHead"><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div><button className="iconBtn" onClick={onClose} aria-label="Close">×</button></div>{children}</div></div>;
}

function Tips({ tips, addTip, setTipStatus, deleteTip }: { tips: Tip[]; addTip: (event: FormEvent<HTMLFormElement>) => void; setTipStatus: (id: string, status: Status) => void; deleteTip: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return <section className="cleanStack"><div className="card"><div className="sectionHead"><div><p className="eyebrow">Control room</p><h2>Manage Tips</h2><p className="muted">Compact table view. Create predictions in a popup form.</p></div><button className="primaryBtn" onClick={() => setOpen(true)}>Add Tip</button></div></div><div className="card tableCard"><div className="tableWrap"><table className="table"><tbody><tr><th>Match</th><th>Prediction</th><th>Status</th><th>Action</th></tr>{tips.map(t => <tr key={t.id}><td><b>{t.homeTeam} vs {t.awayTeam}</b><br /><span className="muted">{t.category} • {new Date(t.matchDate).toLocaleString()}</span></td><td>{t.prediction}<br /><span className="muted">Odds {t.odds}</span></td><td><span className={`status status-${t.status}`}>{t.status}</span></td><td><div className="actions"><button className="secondary" onClick={() => setTipStatus(t.id, 'won')}>Won</button><button className="secondary" onClick={() => setTipStatus(t.id, 'lost')}>Lost</button><button className="danger" onClick={() => deleteTip(t.id)}>Delete</button></div></td></tr>)}</tbody></table></div></div>{open && <FormModal title="Add Tip" eyebrow="Create prediction" onClose={() => setOpen(false)}><form className="form modalForm" onSubmit={(event) => { addTip(event); setOpen(false); }}><input className="input" name="category" placeholder="Category e.g. VIP Odds" required /><input className="input" name="homeTeam" placeholder="Home team" required /><input className="input" name="awayTeam" placeholder="Away team" required /><input className="input" name="prediction" placeholder="Prediction" required /><input className="input" name="odds" type="number" step="0.01" placeholder="Odds" required /><textarea className="input" name="reason" placeholder="Analysis/reason" /><input className="input" name="matchDate" type="datetime-local" defaultValue={nowLocal()} required /><select className="input" name="isPaid" defaultValue="false"><option value="false">Free</option><option value="true">VIP/Paid</option></select><div className="modalActions"><button className="secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primaryBtn">Save Tip</button></div></form></FormModal>}</section>;
}

function Plans({ plans, addPlan, togglePlan, deletePlan }: { plans: Plan[]; addPlan: (event: FormEvent<HTMLFormElement>) => void; togglePlan: (id: string) => void; deletePlan: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return <section className="cleanStack"><div className="card"><div className="sectionHead"><div><p className="eyebrow">VIP monetization</p><h2>Subscription Plans</h2><p className="muted">Add plans from a focused popup form.</p></div><button className="primaryBtn" onClick={() => setOpen(true)}>Add Plan</button></div></div><div className="planGrid">{plans.map(plan => <div className="card planCard" key={plan.id}><span className={`chip ${plan.isActive ? 'vip' : ''}`}>{plan.isActive ? 'ACTIVE' : 'HIDDEN'}</span><h2>{plan.name}</h2><p className="muted">{plan.durationDays} day(s) access</p><h1>{money(plan.amount)}</h1><div className="actions"><button className="secondary" onClick={() => togglePlan(plan.id)}>{plan.isActive ? 'Hide' : 'Activate'}</button><button className="danger" onClick={() => deletePlan(plan.id)}>Delete</button></div></div>)}</div>{open && <FormModal title="Add Subscription Plan" eyebrow="VIP monetization" onClose={() => setOpen(false)}><form className="form modalForm" onSubmit={(event) => { addPlan(event); setOpen(false); }}><input className="input" name="name" placeholder="Plan name" required /><input className="input" name="amount" type="number" placeholder="Amount UGX" required /><input className="input" name="durationDays" type="number" placeholder="Duration days" required /><div className="modalActions"><button className="secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primaryBtn">Save Plan</button></div></form></FormModal>}</section>;
}

function Notifications({ notifications, sendNote }: { notifications: Note[]; sendNote: (event: FormEvent<HTMLFormElement>) => void }) {
  const [open, setOpen] = useState(false);
  return <section className="cleanStack"><div className="card"><div className="sectionHead"><div><p className="eyebrow">Broadcast center</p><h2>Notifications</h2><p className="muted">Compose announcements inside a popup modal.</p></div><button className="primaryBtn" onClick={() => setOpen(true)}>Create Notification</button></div></div><div className="noteList">{notifications.map(note => <div className="card noteCard" key={note.id}><span className="chip">NOTICE</span><h3>{note.title}</h3><p>{note.body}</p><p className="muted">{new Date(note.date).toLocaleString()}</p></div>)}</div>{open && <FormModal title="Create Notification" eyebrow="Broadcast center" onClose={() => setOpen(false)}><form className="form modalForm" onSubmit={(event) => { sendNote(event); setOpen(false); }}><input className="input" name="title" placeholder="Title" required /><textarea className="input" name="body" placeholder="Message" required /><div className="modalActions"><button className="secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primaryBtn">Save Notification</button></div></form></FormModal>}</section>;
}

function Payments({ payments, plans, recordPayment }: { payments: Payment[]; plans: Plan[]; recordPayment: (event: FormEvent<HTMLFormElement>) => void }) {
  const [open, setOpen] = useState(false);
  return <section className="cleanStack"><div className="card"><div className="sectionHead"><div><p className="eyebrow">Finance desk</p><h2>Payment Records</h2><p className="muted">Record payments from a popup form.</p></div><button className="primaryBtn" onClick={() => setOpen(true)}>Record Payment</button></div></div><div className="card tableCard"><div className="tableWrap"><table className="table"><tbody><tr><th>Customer</th><th>Plan</th><th>Amount</th><th>Date</th></tr>{payments.map(payment => <tr key={payment.id}><td>{payment.email}</td><td>{payment.plan}</td><td><b>{money(payment.amount)}</b></td><td>{new Date(payment.date).toLocaleString()}</td></tr>)}</tbody></table></div></div>{open && <FormModal title="Record Payment" eyebrow="Finance desk" onClose={() => setOpen(false)}><form className="form modalForm" onSubmit={(event) => { recordPayment(event); setOpen(false); }}><input className="input" name="email" type="text" placeholder="Customer email or phone reference" required /><select className="input" name="plan" required>{plans.map(plan => <option key={plan.id} value={plan.name}>{plan.name}</option>)}</select><input className="input" name="amount" type="number" placeholder="Amount UGX" required /><div className="modalActions"><button className="secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primaryBtn">Record Payment</button></div></form></FormModal>}</section>;
}
