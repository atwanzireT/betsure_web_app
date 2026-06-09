'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Boxes,
  CreditCard,
  FileText,
  Layers3,
  LogOut,
  Menu,
  ReceiptText,
  Sparkles,
  Trophy,
  Users,
  WalletCards,
} from 'lucide-react';
import { isAuthenticated, logout } from '../lib/auth';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/tips', label: 'Tips', icon: Trophy },
  { href: '/slips', label: 'Bet Slips', icon: FileText },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/payments', label: 'Payments', icon: WalletCards },
  { href: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/plans', label: 'Plans', icon: ReceiptText },
  { href: '/referrals', label: 'Referrals', icon: Sparkles },
  { href: '/categories', label: 'Categories', icon: Layers3 },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

type Props = { title?: string; subtitle?: string; children: React.ReactNode };

export default function AdminLayout({ title = 'BetSure Admin', subtitle = 'Simple Supabase admin management', children }: Props) {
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

  async function out() {
    await logout();
    router.replace('/login');
  }

  if (checkingAuth) {
    return <div className="authLoading"><div className="logo"><Boxes size={22} /></div><p>Checking secure access...</p></div>;
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/dashboard" className="brand" aria-label="BetSure dashboard">
          <div className="logo"><Boxes size={22} /></div>
          <div>
            <h1>BetSure</h1>
            <p>Admin command center</p>
          </div>
        </Link>

        <nav className="nav" aria-label="Main navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} className={path === href || (href === '/slips' && path === '/betslips') ? 'active' : ''} href={href}>
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebarFooter">
          <span className="liveDot" />
          <div><b>Live workspace</b><small>Connected PWA shell</small></div>
        </div>
      </aside>

      <div className="mobileNav" aria-label="Mobile navigation">
        <div className="mobileNavHead"><span className="mobileMenu"><Menu size={17} /> Menu</span><button className="btn secondary compact" onClick={out}><LogOut size={15} /> Logout</button></div>
        <div className="mobileNavScroller">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} className={path === href ? 'active' : ''} href={href}><Icon size={16} /> {label}</Link>
        ))}
        </div>
      </div>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">ADMIN ONLY PWA</p>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="btn secondary desktopLogout" onClick={out}><LogOut size={17} /> Logout</button>
        </header>
        {children}
      </main>
    </div>
  );
}
