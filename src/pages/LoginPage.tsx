import { MailboxLogo } from '../components/mailbox/MailboxLogo';
import { Moon, SunMedium } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? '/mailbox';

  useEffect(() => {
    if (!loading && user) {
      navigate('/mailbox', { replace: true });
    }
  }, [loading, user, navigate]);

  if (loading) {
    return <div className="mb-ui min-h-screen flex items-center justify-center bg-[var(--surface-200)] text-[color:var(--ink)]">Loading…</div>;
  }

  if (user) {
    return <Navigate to="/mailbox" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Login failed');
      return;
    }

    navigate(from, { replace: true });
  };

  return (
    <div className="mb-ui mb-login relative min-h-screen flex items-center justify-center px-(--space-4) py-(--space-7) mb-transition bg-[var(--surface-200)] text-[color:var(--ink)]">
      <button
        type="button"
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={toggleTheme}
        className="absolute right-(--space-4) top-(--space-4) inline-flex h-10 w-10 items-center justify-center rounded-(--radius-full) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-200)]"
      >
        {isDark ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      <div className="mb-login-card w-full max-w-md rounded-(--radius-md) border border-[var(--line)] bg-[var(--surface-raised)]">
        <div className="mb-(--space-5) text-center">
          <MailboxLogo />
          <h1 className="mt-(--space-4) mb-title font-bold">Admin sign-in</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-(--space-4)">
          <div>
            <label htmlFor="login-email" className="mb-(--space-2) block mb-label font-semibold text-[color:var(--ink-muted)]">Email</label>
            <input
              id="login-email" autoComplete="username"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-3) mb-address outline-none mb-transition border-[var(--line-strong)] bg-[var(--surface-100)] text-[color:var(--ink)] focus:border-[var(--routed)]"
              placeholder="you@company.com"
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-(--space-2) block mb-label font-semibold text-[color:var(--ink-muted)]">Password</label>
            <input
              id="login-password" autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-3) mb-small outline-none mb-transition border-[var(--line-strong)] bg-[var(--surface-100)] text-[color:var(--ink)] focus:border-[var(--routed)]"
              placeholder="••••••••"
              required
            />
          </div>

          {error ? (
            <div className="rounded-(--radius-md) border border-[var(--blocked)] bg-[var(--blocked-tint)] px-(--space-3) py-(--space-2) mb-small text-[color:var(--blocked)]">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mb-primary w-full px-(--space-4) py-(--space-3)"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

      </div>
    </div>
  );
}
