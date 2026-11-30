import ReplyHeadline from './ReplyHeadline';
import { useState, MouseEvent } from 'react';
import { FAQ_LIST } from '../data';
import { Check, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

interface PricingFaqCTAProps {
  onBookDemo: () => void;
  onExploreUseCases: () => void;
}

export default function PricingFaqCTA({ onBookDemo, onExploreUseCases }: PricingFaqCTAProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleExploreClick = (e: MouseEvent) => {
    e.preventDefault();
    onExploreUseCases();
  };

  const pricingCards = [
    {
      name: 'Starter',
      tagline: 'For single inbox workflows.',
      price: '₹21,000',
      period: '/ month',
      features: [
        '1 active agent identity',
        'Up to 500 tasks / month',
        'Standard ERP/DB integrations',
        'Automatic manager CC',
        'Standard domain routing'
      ],
      cta: 'Get Started with Starter',
      isPopular: false
    },
    {
      name: 'Professional',
      tagline: 'For multi-agent operations.',
      price: '₹42,000',
      period: '/ month',
      features: [
        '5 active agent identities',
        'Up to 2,500 tasks / month',
        'Advanced ERP/DB/CRM integration support',
        'Thread-aware context memory',
        'Custom business rules playbooks'
      ],
      cta: 'Go Professional',
      isPopular: true
    },
    {
      name: 'Enterprise',
      tagline: 'For full workforce automation.',
      price: 'Custom Pricing',
      period: '',
      features: [
        'Unlimited agent identities',
        'Unlimited operational volumes',
        'Custom endpoint integrations',
        'Dedicated execution boundaries',
        '24/7 priority support'
      ],
      cta: 'Contact Sales',
      isPopular: false
    }
  ];

  return (
    <div id="pricing-faq-cta-wrapper" className="divide-y transition-colors duration-300 divide-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">

      {/* 1. Pricing Section */}
      <section id="pricing-section" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>how much does it cost?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Predictable plans based on active agent identities and message volumes. Upgrade anytime.
            </p>
          </div>

          <div
            className="grid gap-(--space-6) w-full max-w-(--container-max) mx-auto items-stretch"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          >
            {pricingCards.map((card, idx) => (
              <div
                key={idx}
                id={`pricing-card-${idx}`}
                className={`ha-card p-(--space-6) rounded-(--radius-lg) border flex flex-col justify-between relative transition-all duration-150 ${
                  card.isPopular
                    ? 'border-[color:var(--action)] bg-[color:var(--surface-raised)] z-10'
                    : 'border-[color:var(--line)] bg-[color:var(--surface-100)]'
                }`}
              >

                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-bold text-[color:var(--ink)]">
                      {card.name}
                    </h3>
                    <p className="text-xs leading-relaxed min-h-[32px] text-[color:var(--ink-muted)]">
                      {card.tagline}
                    </p>
                  </div>

                  <div className="border-y py-(--space-5) border-[color:var(--line)]">
                    <span className={card.period ? 'site-numeral' : 'site-custom-price'}>
                      {card.price}
                    </span>
                    {card.period && (
                      <span className="text-xs text-[color:var(--ink-muted)] font-mono ml-(--space-1)">{card.period}</span>
                    )}
                    <span className="text-[10px] text-[color:var(--ink-muted)] block mt-(--space-1) font-mono">Based on active usage metrics</span>
                  </div>

                  <ul className="space-y-3.5">
                    {card.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex gap-2.5 text-xs text-[color:var(--ink-muted)]">
                        <Check className="h-4.5 w-4.5 text-[color:var(--done)] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  id={`pricing-cta-btn-${idx}`}
                  onClick={onBookDemo}
                  className={`ha-btn ${card.isPopular ? 'ha-btn--primary' : 'ha-btn--secondary'} w-full mt-(--space-6)`}
                >
                  {card.cta}
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 2. FAQ Section */}
      <section id="faq" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center space-y-(--space-4)">
            <ReplyHeadline>what else should I know?</ReplyHeadline>
            <p className="text-sm sm:text-base max-w-xl mx-auto text-[color:var(--ink-muted)]">
              Everything you need to know about setting up and running dedicated AI email-native agents safely.
            </p>
          </div>

          <div className="rounded-(--radius-md) border divide-y max-w-3xl mx-auto transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] divide-[color:var(--line)]">
            {FAQ_LIST.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="p-1">
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left p-(--space-4) sm:p-(--space-5) flex items-center justify-between gap-(--space-4) group cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className={`text-xs sm:text-sm font-bold transition-colors ${
                      isOpen
                        ? 'text-[color:var(--action)]'
                        : 'text-[color:var(--ink)] group-hover:text-[color:var(--ink)]'
                    }`}>
                      {item.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4.5 w-4.5 text-[color:var(--action)]" />
                    ) : (
                      <ChevronDown className="h-4.5 w-4.5 text-[color:var(--ink-muted)] group-hover:text-[color:var(--ink-muted)]" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-(--space-4) sm:px-(--space-5) pb-(--space-5) text-xs sm:text-sm leading-relaxed font-sans text-[color:var(--ink-muted)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 3. Final CTA Section */}
      <section id="final-cta" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">
        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) relative z-10">
          <div className="rounded-(--radius-lg) border p-(--space-6) md:p-(--space-8) text-center space-y-(--space-6) relative overflow-hidden transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)]">


            <ReplyHeadline>can we see it in action?</ReplyHeadline>

            <p className="text-sm sm:text-base leading-relaxed max-w-2xl mx-auto text-[color:var(--ink-muted)]">
              Give your systems their own email addresses and watch work run autonomously. Get started with Hello Agent today.
            </p>

            <div className="pt-(--space-4) flex flex-col sm:flex-row items-center justify-center gap-(--space-4) max-w-sm mx-auto">
              <button
                id="final-cta-book-demo-btn"
                onClick={onBookDemo}
                className="ha-btn ha-btn--primary"
              >
                <Calendar className="h-4.5 w-4.5" />
                <span>Book a demo</span>
              </button>
              <button
                id="final-cta-explore-usecases-btn"
                onClick={handleExploreClick}
                className="ha-btn ha-btn--secondary"
              >
                Explore use cases
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
