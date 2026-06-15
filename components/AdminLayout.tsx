'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, Boxes, ChevronDown, CreditCard, FileText, Home, Layers3, LogOut, Menu, ReceiptText, Search, Settings, ShieldCheck, Sparkles, Trophy, Users, WalletCards } from 'lucide-react';
import { isAuthenticated, logout } from '../lib/auth';

const groups = [
  { title: '', items: [{ href: '/dashboard', label: 'Dashboard', icon: Home }] },
  { title: 'Management', items: [
    { href: '/users', label: 'Users', icon: Users },
    { href: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
    { href: '/payments', label: 'Payments', icon: WalletCards },
    { href: '/plans', label: 'Subscription Plans', icon: ReceiptText },
    { href: '/categories', label: 'Tip Categories', icon: Layers3 },
  ]},
  { title: 'Tips & Content', items: [
    { href: '/tips', label: 'Match Tips', icon: Trophy },
    { href: '/slips', label: 'Bet Slips', icon: FileText },
    { href: '/notifications', label: 'Notifications', icon: Bell },
  ]},
  { title: 'Engagement', items: [
    { href: '/referrals', label: 'Referrals', icon: Sparkles },
    { href: '/revenue-share', label: 'Revenue Share', icon: Boxes },
  ]},
  { title: 'System', items: [
    { href: '/admin-users', label: 'Admin Users', icon: ShieldCheck },
    { href: '/auth-logs', label: 'Auth Logs', icon: FileText },
    { href: '/settings', label: 'Settings', icon: Settings },
  ]},
];
const flatLinks = groups.flatMap(group => group.items);

type Props = { title?: string; subtitle?: string; children: React.ReactNode };

export default function AdminLayout({ title = 'Dashboard', subtitle = '', children }: Props) {
  const path = usePathname();
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let mounted = true;
    isAuthenticated().then(allowed => {
      if (!mounted) return;
      if (!allowed) router.replace('/login');
      else setCheckingAuth(false);
    });
    return () => { mounted = false; };
  }, [router]);

  async function out() { await logout(); router.replace('/login'); }
  const active = (href: string) => path === href || (href === '/slips' && path === '/betslips');

  if (checkingAuth) return <div className="authLoading"><div className="logo appLogoMark"><img src="/branding/betsure_logo.png" alt="BetSure" /></div><p>Checking secure access...</p></div>;

  return (
    <div className="adminShell">
      <aside className="adminSidebar">
        <Link href="/dashboard" className="adminBrand" aria-label="BetSure dashboard">
          <div className="adminLogo"><img src="/branding/betsure_logo.png" alt="BetSure" /></div>
          <div><h1>BetSure</h1><p>Admin Panel</p></div>
        </Link>
        <nav className="adminNav" aria-label="Main navigation">
          {groups.map(group => <div className="navGroup" key={group.title || 'home'}>
            {group.title && <span className="navLabel">{group.title}</span>}
            {group.items.map(({ href, label, icon: Icon }) => <Link key={`${group.title}-${label}`} className={active(href) ? 'active' : ''} href={href}><Icon size={18} /><span>{label}</span></Link>)}
          </div>)}
        </nav>
        <div className="proTipCard"><div className="proTipTitle"><span><Trophy size={15} /></span> Pro Tip</div><p>Keep your tips updated regularly to keep users engaged and subscribed.</p><Link href="/tips">View Tips →</Link></div>
      </aside>
      <div className="mobileNav" aria-label="Mobile navigation"><div className="mobileNavHead"><span className="mobileMenu"><Menu size={17} /> Menu</span><button className="btn secondary compact" onClick={out}><LogOut size={15} /> Logout</button></div><div className="mobileNavScroller">{flatLinks.map(({ href, label, icon: Icon }) => <Link key={`${href}-${label}`} className={active(href) ? 'active' : ''} href={href}><Icon size={16} /> {label}</Link>)}</div></div>
      <main className="adminMain">
        <header className="adminTopbar">
          <button className="menuIcon" aria-label="Menu"><Menu size={24} /></button>
          <div className="adminSearch"><Search size={18} /><input placeholder="Search something..." /><span>Ctrl + /</span></div>
          <div className="adminProfileArea"><button className="bellBtn" aria-label="Notifications"><Bell size={21} /><em>8</em></button><div className="adminAvatar"><img src="/branding/betsure_logo.png" alt="Admin" /></div><div className="adminName"><b>Admin</b><small>Super Admin</small></div><button className="profileChevron" onClick={out} title="Logout"><ChevronDown size={18} /></button></div>
        </header>
        {(title || subtitle) && <div className="pageTitle"><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>}
        {children}
        <footer className="adminFooter"><span>© 2026 BetSure. All rights reserved.</span><span>Made with <b>♥</b> for winners</span></footer>
      </main>
    </div>
  );
}
