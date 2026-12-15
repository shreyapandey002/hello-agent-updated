import { Field, Logo } from '../website/approvedSite';
import { MailboxLogo } from '../components/mailbox/MailboxLogo';
import { Moon, SunMedium } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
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
    <div className="auth">
      <aside className="auth__side ha-on-brand">
        <Link to="/" aria-label="Hello Agent home"><Logo height={28} tone="on-brand" /></Link>
        <div>
          <p className="display-m"><span className="re">Re:</span> what needs me today?</p>
          <p className="lead">Your mailbox opens on the few things that are waiting on a person. Everything else is already handled.</p>
        </div>
        <span className="mono small">helloagent.email</span>
      </aside>
      <main className="auth__main" id="main">
        <button type="button" className="icon-btn login-theme-toggle" onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}>
          {isDark ? <SunMedium size={20} /> : <Moon size={20} />}
        </button>
        <form className="auth__form" onSubmit={handleSubmit}>
          <Link to="/" className="auth__mobile-logo" aria-label="Hello Agent home"><Logo height={24} /></Link>
          <h1 className="display-s">Log in to your mailbox</h1>
          <p className="muted">For workspace admins. Your team and customers just use email.</p>
          <Field label="Work email"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@company.com" /></Field>
          <Field label="Password"><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></Field>
          {error && <p className="ha-field__error" role="alert">{error}</p>}
          <button type="submit" className="ha-btn ha-btn--primary ha-btn--lg" disabled={submitting}>{submitting ? 'Logging in?' : 'Log in'}</button>
          <div className="auth__links">
            <a href="mailto:hello@helloagent.email?subject=Password%20reset" className="link">Forgot your password?</a>
            <Link to="/contact" className="link">Need an account?</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
