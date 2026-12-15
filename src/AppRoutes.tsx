import { Navigate, Route, Routes } from 'react-router-dom';
import {
  Home, HowItWorks, Routing, Domains, Trust, Agents, Pricing,
  Contact, Legal, NotFound, PageEffects,
} from './website/approvedSite';
import { PublicSiteProviders } from './website/publicIntegration';
import { ProtectedRoute } from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import MailboxPage from './pages/MailboxPage';

export default function AppRoutes() {
  return (
    <PublicSiteProviders>
      <PageEffects />
      <nav aria-label="Skip link"><a className="skip" href="#main">Skip to content</a></nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/routing" element={<Routing />} />
        <Route path="/domains" element={<Domains />} />
        <Route path="/trust" element={<Trust />} />
        <Route path="/agents" element={<Agents />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Legal page="privacy" />} />
        <Route path="/terms" element={<Legal page="terms" />} />
        <Route path="/security" element={<Legal page="security" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<Navigate to="/login" replace />} />
        <Route path="/mailbox" element={<ProtectedRoute><MailboxPage /></ProtectedRoute>} />
        <Route path="/mailbox/:threadId" element={<ProtectedRoute><MailboxPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </PublicSiteProviders>
  );
}
