import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../ThemeContext';
import DemoModal from '../components/DemoModal';

const BookingContext = createContext({ open: () => {}, loginPath: '/login' });
const MotionContext = createContext({ reduced: false, paused: false, still: false, setPaused: (_value: boolean) => {} });

export function useBooking() { return useContext(BookingContext); }
export function useLandingMotion() { return useContext(MotionContext); }

export function useApprovedTheme() {
  const { theme, toggleTheme } = useTheme();
  return { theme: theme === 'dark' ? 'ink' : 'paper', toggle: toggleTheme };
}

export function PublicSiteProviders({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused, setPaused] = useState(false);
  const still = reduced || paused;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = still ? 'still' : 'on';
    return () => { delete document.documentElement.dataset.motion; };
  }, [still]);

  return (
    <MotionConfig reducedMotion="user">
      <MotionContext.Provider value={{ reduced, paused, still, setPaused }}>
        <BookingContext.Provider value={{ open: () => setBookingOpen(true), loginPath: user ? '/mailbox' : '/login' }}>
          {children}
          <DemoModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
        </BookingContext.Provider>
      </MotionContext.Provider>
    </MotionConfig>
  );
}

export function openContactEmail({ name, email, topic, message }: { name: string; email: string; topic: string; message: string }) {
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  window.location.href = `mailto:hello@helloagent.email?subject=${encodeURIComponent(topic)}&body=${body}`;
}
