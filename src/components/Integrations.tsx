import ReplyHeadline from './ReplyHeadline';
import { INTEGRATION_CARDS } from '../data';
import { Layers, Database, Users, Ticket, CreditCard, BookOpen, FolderOpen, Cpu, CheckCircle } from 'lucide-react';

export default function Integrations() {

  const getIcon = (name: string) => {
    const size = 'h-5 w-5 text-[color:var(--action)]';
    switch (name) {
      case 'ERP':
        return <Layers className={size} />;
      case 'Database':
        return <Database className={size} />;
      case 'CRM':
        return <Users className={size} />;
      case 'Ticketing System':
        return <Ticket className={size} />;
      case 'Accounting Software':
        return <CreditCard className={size} />;
      case 'Knowledge Base':
        return <BookOpen className={size} />;
      case 'File Storage':
        return <FolderOpen className={size} />;
      case 'Internal APIs':
        return <Cpu className={size} />;
      default:
        return <Layers className={size} />;
    }
  };

  return (
    <section
      id="integrations"
      className="relative py-(--space-7) md:py-(--space-8) lg:py-(--space-9) border-t transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink)]"
    >

      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) relative z-10 space-y-(--space-8)">

        {/* Header copy */}
        <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
          <ReplyHeadline>can agents work with our systems?</ReplyHeadline>
          <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
            Hello Agent doesn&apos;t operate in a vacuum. It securely integrates with your enterprise resource planners (ERP), client relationship managers (CRM), transactional databases, and internal APIs to read, write, and synchronize data automatically.
          </p>
        </div>

        {/* Integrations Grid */}
        <div
          className="grid gap-(--space-5) w-full max-w-(--container-max) mx-auto"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
        >
          {INTEGRATION_CARDS.map((card, idx) => (
            <div
              key={idx}
              id={`integration-card-${idx}`}
              className="ha-card p-(--space-5) rounded-(--radius-md) border transition-all duration-150 flex flex-col justify-between bg-[color:var(--surface-raised)] border-[color:var(--line)] hover:border-[color:var(--routed)] hover:bg-[color:var(--surface-raised)]"
            >
              <div className="space-y-4">
                {/* Card Header with connection indicators */}
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-(--radius-md) border flex items-center justify-center transition-colors bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                    {getIcon(card.name)}
                  </div>
                  <span className="inline-flex items-center gap-(--space-1) text-[9px] font-mono font-bold px-(--space-2) py-0.5 rounded-(--radius-xs) border text-[color:var(--done)] bg-[color:var(--done-tint)] border-[color:var(--done)]">
                    <span className="h-1 w-1 rounded-(--radius-full) bg-[color:var(--done-tint)]" />
                    <span>READY</span>
                  </span>
                </div>

                {/* Body details */}
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold transition-colors duration-150 text-[color:var(--ink)]">
                    {card.name}
                  </h3>
                  <p className="text-xs sm:text-sm leading-normal transition-colors duration-150 text-[color:var(--ink-muted)]">
                    {card.actions}
                  </p>
                </div>
              </div>

              {/* Verified sync mark */}
              <div className="mt-(--space-5) pt-(--space-3) border-t flex items-center gap-1.5 font-mono text-[9px] text-[color:var(--ink-muted)] transition-colors duration-150 border-[color:var(--line)]">
                <CheckCircle className="h-3.5 w-3.5 text-[color:var(--done)]" />
                <span>SECURE WRITE_SYNC ENABLED</span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary warning/safeguard */}
        <div className="rounded-(--radius-md) border p-(--space-5) max-w-3xl mx-auto text-center font-mono text-[11px] text-[color:var(--ink-muted)] transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)]">
          <span>🔒 ALL DATA CHANNELS ARE MUTUALLY ENCRYPTED OVER SECURE SERVICE LAYER PROTOCOLS</span>
        </div>

      </div>
    </section>
  );
}
