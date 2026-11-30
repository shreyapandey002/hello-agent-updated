import { useState, MouseEvent } from 'react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../ThemeContext';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onBookDemo: () => void;
}

export default function Navbar({ onBookDemo }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const isDark = theme === 'dark';

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    }
  };

  const navItems = [
    { label: 'Product', id: 'new-work-interface' },
    { label: 'Agents', id: 'dedicated-agents' },
    { label: 'Sandbox', id: 'agent-sandbox' },
    { label: 'Integrations', id: 'integrations' },
    { label: 'Multi-Agent', id: 'multi-agent' },
    { label: 'Security', id: 'security-control' },
    { label: 'Pricing', id: 'pricing-section' },
  ];

  return (
    <nav id="main-navigation" className="site-nav" aria-label="Main navigation">
      <div className="site-container site-nav-bar">
        <a href="#hero-section" className="site-logo" onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        }}>
          <img src={isDark ? '/static/branding/helloagent-lockup-paper.svg' : '/static/branding/helloagent-lockup.svg'} width="142" alt="Hello Agent" />
        </a>

        <div id="site-navigation-links" className="site-nav-links" data-open={mobileMenuOpen}>
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`} onClick={(event) => handleNavClick(event, item.id)}>{item.label}</a>
          ))}
          <Link className="ha-btn ha-btn--secondary" to={user ? '/mailbox' : '/login'} onClick={() => setMobileMenuOpen(false)}>
            {user ? 'Mailbox' : 'Login'}
          </Link>
          <button type="button" className="ha-btn ha-btn--primary" onClick={() => {
            setMobileMenuOpen(false);
            onBookDemo();
          }}>Book a demo</button>
        </div>

        <div className="site-nav-controls">
          <button type="button" onClick={toggleTheme} id="theme-toggle-btn" className="site-icon-button" aria-label={isDark ? 'Switch to Paper theme' : 'Switch to Ink theme'}>
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button type="button" className="site-icon-button site-menu-button" onClick={() => setMobileMenuOpen((open) => !open)}
            aria-controls="site-navigation-links" aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}>
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
