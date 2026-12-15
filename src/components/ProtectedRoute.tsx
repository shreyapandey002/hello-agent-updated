import { MailboxLogo } from './mailbox/MailboxLogo';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mb-ui min-h-screen flex items-center justify-center bg-[var(--surface-200)] text-[var(--ink)]">
        <div className="text-center space-y-(--space-3)">
          <MailboxLogo mark />
          <p className="mb-small text-[var(--ink-muted)]">Checking your session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
