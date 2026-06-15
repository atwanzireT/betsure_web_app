'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { login } from '../../lib/auth';

export default function Login() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <main className="loginScreen">
      <section className="loginShell">
        <aside className="loginBrandPanel">
          <div className="loginBrandTop">
            <span className="loginLogo"><img src="/branding/betsure_logo.png" alt="BetSure logo" /></span>
            <div>
              <h1>BetSure</h1>
              <p>Admin Control Center</p>
            </div>
          </div>

          <div className="loginBrandCopy">
            <span className="loginKicker"><Sparkles size={14} /> Premium dashboard</span>
            <h2>Manage tips, slips, users and payments from one secure place.</h2>
            <p>Built for quick publishing and clean Supabase-powered administration.</p>
          </div>

          <div className="loginStats">
            <div><b>24/7</b><span>Admin access</span></div>
            <div><b>Secure</b><span>Role protected</span></div>
          </div>
        </aside>

        <section className="loginFormPanel">
          <div className="loginFormHeader">
            <span className="loginIcon"><LockKeyhole size={22} /></span>
            <p>Use your admin username, email, or phone number.</p>
            <h2>Welcome back</h2>
          </div>

          <form onSubmit={submit} className="loginFormModern">
            <label className="loginField">
              <span>Username, email, or phone</span>
              <div className="loginInputWrap">
                <UserRound size={18} />
                <input
                  type="text"
                  autoComplete="username"
                  placeholder="admin@betsure.com"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="loginField">
              <span>Password</span>
              <div className="loginInputWrap">
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="passwordToggle"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {error && <div className="notice error">{error}</div>}

            <button className="loginSubmit" type="submit" disabled={loading}>
              {loading ? <Loader2 className="spin" size={18} /> : <ShieldCheck size={18} />}
              {loading ? 'Checking account...' : 'Sign in to dashboard'}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}
