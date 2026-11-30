import { MouseEvent } from 'react';

interface FooterProps {
  onLinkClick: (id: string) => void;
}

export default function Footer({ onLinkClick }: FooterProps) {

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onLinkClick(id);
  };

  return (
    <footer
      id="footer-section" data-theme="ink"
      className="site-footer border-t relative overflow-hidden transition-colors duration-150 bg-[color:var(--surface-100)] text-[color:var(--ink)] border-[color:var(--line)]"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) py-(--space-8) relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start border-b pb-(--space-7) transition-colors border-[color:var(--line)]">

          {/* Logo & Pitch (6 cols) */}
          <div className="md:col-span-6 space-y-4">
            <img className="site-logo" src="/static/branding/helloagent-lockup-paper.svg" width="142" alt="Hello Agent" />
            <p className="text-xs md:text-sm max-w-sm leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Email-native agents for business work. Give agents their own email addresses so they can receive requests, work across your systems, and reply in the same thread.
            </p>
          </div>

          {/* Nav Links (6 cols) */}
          <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-(--space-5) text-xs md:text-sm">

            <div className="space-y-3">
              <h4 className="font-bold text-[color:var(--ink-muted)] text-[10px] font-mono">Product</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#product-explanation"
                    onClick={(e) => handleNavClick(e, 'product-explanation')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    What is Hello Agent?
                  </a>
                </li>
                <li>
                  <a
                    href="#agent-sandbox"
                    onClick={(e) => handleNavClick(e, 'agent-sandbox')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    Sandbox Sandbox
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    onClick={(e) => handleNavClick(e, 'features')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    Product Features
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-[color:var(--ink-muted)] text-[10px] font-mono">Use Cases</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#use-cases"
                    onClick={(e) => handleNavClick(e, 'use-cases')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    Operations Agent
                  </a>
                </li>
                <li>
                  <a
                    href="#use-cases"
                    onClick={(e) => handleNavClick(e, 'use-cases')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    Finance Agent
                  </a>
                </li>
                <li>
                  <a
                    href="#use-cases"
                    onClick={(e) => handleNavClick(e, 'use-cases')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    HR Vetting
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <h4 className="font-bold text-[color:var(--ink-muted)] text-[10px] font-mono">Enterprise</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#security-control-matrix"
                    onClick={(e) => handleNavClick(e, 'security-control-matrix')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    Security & Control
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing-section"
                    onClick={(e) => handleNavClick(e, 'pricing-section')}
                    className="transition-colors text-[color:var(--ink-muted)] hover:text-[color:var(--action)]"
                  >
                    Pricing Models
                  </a>
                </li>
                <li>
                  <a
                    href="#final-cta"
                    onClick={(e) => handleNavClick(e, 'final-cta')}
                    className="font-bold transition-colors text-[color:var(--action)] hover:text-[color:var(--action)]"
                  >
                    Get Started
                  </a>
                </li>
              </ul>
            </div>

          </div>

        </div>

        {/* Small footer line */}
        <div className="pt-(--space-6) flex flex-col sm:flex-row items-center justify-between text-[11px] text-[color:var(--ink-muted)] gap-(--space-3)">
          <span>&copy; {new Date().getFullYear()} Hello Agent Inc. All rights reserved.</span>
        </div>

      </div>
    </footer>
  );
}
