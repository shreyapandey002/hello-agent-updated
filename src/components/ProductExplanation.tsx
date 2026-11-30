import ReplyHeadline from './ReplyHeadline';
import { Mail, ArrowRight, Server, Search, Terminal, Database, Send, Users } from 'lucide-react';

export default function ProductExplanation() {

  const steps = [
    {
      label: 'User sends email',
      desc: 'Inbound message triggers workspace',
      icon: Mail,
    },
    {
      label: 'Hello Agent inbox',
      desc: 'Secure email routing gateway',
      icon: Server,
    },
    {
      label: 'Agent identifies task',
      desc: 'Neural intent analysis',
      icon: Search,
    },
    {
      label: 'Checks connected tools',
      desc: 'Reads target ERP & CRM details',
      icon: Terminal,
    },
    {
      label: 'Updates ERP / DB / CRM',
      desc: 'Writes state back in background',
      icon: Database,
    },
    {
      label: 'Replies with result',
      desc: 'Dispatches detailed outcome',
      icon: Send,
    },
    {
      label: 'Manager stays CC\'d',
      desc: 'Complete transparency automatically',
      icon: Users,
    }
  ];

  return (
    <section
      id="product-explanation"
      className="relative py-(--space-7) md:py-(--space-8) lg:py-(--space-9) border-t transition-colors duration-150 bg-[color:var(--surface-100)] text-[color:var(--ink)] border-[color:var(--line)]"
    >

      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-(--space-4) mb-(--space-8)">
          <ReplyHeadline>what is Hello Agent?</ReplyHeadline>
          <p className="text-sm sm:text-base md:text-lg leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
            Hello Agent is an email-native agent layer for business workflows. Each agent gets a dedicated email address, business instructions, connected tools, and a runtime that can process incoming requests in the background.
          </p>
        </div>

        {/* Horizontal/Vertical Visual Flow Diagram */}
        <div className="rounded-(--radius-lg) border p-(--space-5) md:p-10 transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-raised)] max-w-6xl mx-auto space-y-(--space-6)">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 relative">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  id={`explanation-step-${idx}`}
                  className="relative flex flex-col items-center text-center p-(--space-5) rounded-(--radius-md) border transition-all duration-150 group bg-[color:var(--surface-raised)] border-[color:var(--line)] hover:border-[color:var(--line)]"
                >
                  {/* Step counter */}
                  <span className="absolute top-3 left-3 flex h-5 w-5 items-center justify-center rounded-(--radius-full) text-[10px] font-bold border transition-colors bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink-muted)] group-hover:text-[color:var(--action)] group-hover:border-[color:var(--action)]">
                    0{idx + 1}
                  </span>

                  {/* Icon wrapper */}
                  <div className="flex h-12 w-12 items-center justify-center rounded-(--radius-md) border mb-(--space-4) transition-transform duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                    <Icon className="h-5 w-5 text-[color:var(--action)]" />
                  </div>

                  {/* Text Details */}
                  <h4 className="font-display text-xs sm:text-sm font-bold mb-(--space-2) leading-tight transition-colors duration-150 text-[color:var(--ink)]">
                    {step.label}
                  </h4>
                  <p className="text-[10px] sm:text-xs font-medium leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
                    {step.desc}
                  </p>

                  {/* Connector arrow line for desktop screens */}
                  {idx < steps.length - 1 && (
                    <div className="hidden lg:flex absolute top-1/2 -right-3 transform -translate-y-1/2 z-20 text-[color:var(--ink-muted)] dark:text-[color:var(--ink)]">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Flow status footer bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t pt-(--space-5) gap-(--space-4) border-[color:var(--line)]">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-(--radius-full) bg-[color:var(--routed-tint)]" />
              <span className="font-mono text-[10px] sm:text-xs text-[color:var(--ink-muted)]">
                INTEGRATION PROTOCOL: ACTIVE
              </span>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-xs sm:text-sm font-display font-medium italic text-[color:var(--ink-muted)]">
                &ldquo;The inbox becomes the trigger. The agent becomes the operator.&rdquo;
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
