'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LockKeyhole, ShieldCheck } from 'lucide-react';
import { login } from '../../lib/auth';

export default function Login() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(identifier, password);
    setLoading(false);
    if (result.ok) router.replace('/dashboard');
    else setError(result.message || 'Login failed');
  }

  return (
    <div className="loginPage">
      <div className="loginCard card">
        <div className="hero loginHero">
          <div className="brand compactBrand">
            <div className="logo"><ShieldCheck size={22} /></div>
            <div><h1>BetSure Admin</h1><p>Registered users only</p></div>
          </div>
          <span className="pill"><LockKeyhole size={14} /> Secure access</span>
          <h2>Welcome back</h2>
          <p className="muted heroCopy">Sign in with a user already registered in the BetSure users table. You can use username, email, or phone number.</p>
        </div>
        <form onSubmit={submit} className="form loginForm">
          <label className="label">Username, email, or phone<input className="input" type="text" autoComplete="username" placeholder="admin, admin@dailysurewins.com, or 256..." value={identifier} onChange={e => setIdentifier(e.target.value)} required /></label>
          <label className="label">Password<input className="input" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          {error && <div className="notice error">{error}</div>}
          <button className="btn" type="submit" disabled={loading}>{loading ? <Loader2 className="spin" size={17} /> : <ShieldCheck size={17} />} {loading ? 'Checking account...' : 'Login'}</button>
        </form>
      </div>
    </div>
  );
}
