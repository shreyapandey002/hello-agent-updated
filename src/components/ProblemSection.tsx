import ReplyHeadline from './ReplyHeadline';
import { Mail, ShieldClose, Layers, FileText, Send, SquareSlash } from 'lucide-react';

export default function ProblemSection() {

  const interfaceCards = [
    {
      title: 'No dashboard required',
      desc: 'Users or clients never need to learn another software platform or login portal. They work entirely in their own email client.',
      icon: SquareSlash,
    },
    {
      title: 'No manual trigger required',
      desc: 'No workflows to configure manually, no scheduled jobs, and no buttons to press. The email itself initiates action.',
      icon: Layers,
    },
    {
      title: 'No prompt window required',
      desc: 'Stop fighting with long text boxes or prompt tuning. Agents are governed by robust operational boundaries.',
      icon: FileText,
    },
    {
      title: 'No context switching',
      desc: 'Keep information in context. Agents operate across existing business tools silently while keeping managers in the CC loop.',
      icon: ShieldClose,
    },
    {
      title: 'Just send an email and wait',
      desc: 'Send a request, walk away, and await the response. Autonomous operation ensures records are updated in real time.',
      icon: Send,
    }
  ];

  return (
    <section
      id="new-work-interface"
      className="relative py-(--space-7) md:py-(--space-8) lg:py-(--space-9) transition-colors duration-150 border-t bg-[color:var(--surface-raised)] text-[color:var(--ink)] border-[color:var(--line)]"
    >

      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Column: Heading and copy */}
          <div className="lg:col-span-5 space-y-6">

            <ReplyHeadline>can work start with an email?</ReplyHeadline>

            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Most business work still begins in email. Requests, documents, approvals, escalations, invoices, shipment updates, support tickets, and operational queries all arrive in inboxes.
            </p>

            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Hello Agent turns those emails into executable work. The agent receives the request, runs the workflow, updates connected systems, and replies with the result.
            </p>

            <div className="pt-4">
              <div className="flex items-center gap-(--space-3) p-(--space-4) rounded-(--radius-md) border max-w-md transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                <div className="p-2.5 rounded-(--radius-sm) bg-[color:var(--routed-tint)] border border-[color:var(--action)] text-[color:var(--action)]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">
                    Email is the Universal API
                  </h4>
                  <p className="text-xs text-[color:var(--ink-muted)] leading-normal">Connects your partners, clients, and internal nodes without integration overhead.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Visual cards stack */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {interfaceCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  id={`interface-card-${idx}`}
                  className={`ha-card group p-(--space-5) rounded-(--radius-md) border transition-all duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)] hover:border-[color:var(--action)] hover:bg-[color:var(--surface-200)] ${idx === 4 ? 'sm:col-span-2' : ''}`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-(--radius-md) border mb-(--space-4) transition-all duration-150 bg-[color:var(--surface-100)] border-[color:var(--line)]">
                    <Icon className="h-5 w-5 text-[color:var(--action)]" />
                  </div>

                  <h3 className="font-display text-lg font-bold mb-(--space-2) transition-colors duration-150 text-[color:var(--ink)] group-hover:text-[color:var(--action)]">
                    {card.title}
                  </h3>

                  <p className="text-xs sm:text-sm leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)] group-hover:text-[color:var(--ink-muted)]">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
