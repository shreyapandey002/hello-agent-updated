import ReplyHeadline from './ReplyHeadline';

interface HeroProps {
  onBookDemo: () => void;
  onSeeHowItWorks: () => void;
}

export default function Hero({ onBookDemo, onSeeHowItWorks }: HeroProps) {
  return (
    <section id="hero-section" className="ha-on-brand site-hero">
      <div className="site-container">
        <div className="ha-reply">
          <p className="site-hero-descriptor">Email-native agents for business work</p>
          <ReplyHeadline as="h1">can someone update the ERP?</ReplyHeadline>
          <div className="ha-reply__answer">
            <span className="ha-agent ha-agent--ochre ha-agent--lg" aria-hidden="true">O</span>
            <div>
              <p className="ha-reply__text"><mark className="ha-tick">Done.</mark> MS-4821 is in transit, the invoice is marked Partially Paid, and your manager is CC’d.</p>
              <p className="ha-reply__stamp">Example reply · Ops Agent · ops@acme.helloagent.email · replied 41 seconds later</p>
            </div>
          </div>
          <div className="site-hero-actions">
            <button type="button" onClick={onBookDemo} className="ha-btn ha-btn--primary ha-btn--lg">Book a demo</button>
            <button type="button" onClick={onSeeHowItWorks} className="ha-btn ha-btn--on-brand ha-btn--lg">Explore the sandbox</button>
          </div>
        </div>
      </div>
    </section>
  );
}
