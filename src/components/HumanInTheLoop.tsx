import ReplyHeadline from './ReplyHeadline';
import { AGENT_IDENTITIES } from '../data';
import { Mail, CheckCircle2 } from 'lucide-react';

const agentColors = ['ochre', 'indigo', 'slate', 'plum', 'clay', 'rose'];

export default function HumanInTheLoop() {

  return (
    <div id="identities-and-visibility" className="divide-y transition-colors duration-300 divide-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">

      {/* 1. Dedicated Agent Identity Section */}
      <section id="dedicated-agents" className="bg-[color:var(--surface-raised)] py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>can agents use our domain?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Each Hello Agent can have its own email address, instructions, connected systems, task boundaries, and internal manager. Agents do not wait inside chat windows. They receive work through email, run in the background, and respond when the task is complete.
            </p>
          </div>

          {/* Grid of Agent Identity Cards */}
          <div
            className="grid gap-(--space-5) w-full max-w-(--container-max) mx-auto"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          >
            {AGENT_IDENTITIES.map((agent, idx) => (
              <div
                key={idx}
                id={`agent-identity-${idx}`}
                className="ha-card group p-(--space-5) rounded-(--radius-md) border transition-all duration-150 flex flex-col justify-between bg-[color:var(--surface-raised)] border-[color:var(--line)] hover:border-[color:var(--action)] hover:bg-[color:var(--surface-raised)]"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-(--space-2)">
                      <span className={`ha-agent ha-agent--${agentColors[idx % agentColors.length]}`} aria-hidden="true">{agent.role[0]}</span>
                      <h3>{agent.role}</h3>
                    </div>
                    <span className="ha-status ha-status--received ha-status--pill">{agent.status}</span>
                  </div>

                  {/* Emails */}
                  <div className="space-y-1.5 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[color:var(--ink-muted)]" />
                      <span className="ha-address">{agent.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[color:var(--ink-muted)]">
                      <span className="text-[9px] text-[color:var(--ink-muted)] w-16">CC Manager:</span>
                      <span className="min-w-0">{agent.managerCc}</span>
                    </div>
                  </div>

                  <div className="h-[1px] bg-[color:var(--surface-raised)]" />

                  {/* Tasks */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-[color:var(--ink-muted)] block">Authorized Scope:</span>
                    <ul className="space-y-1">
                      {agent.tasks.map((task, sIdx) => (
                        <li key={sIdx} className="text-xs text-[color:var(--ink-muted)] flex items-center gap-1.5">
                          <span className="text-[color:var(--action)] text-xs font-bold">•</span>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Connected System summary badges */}
                <div className="mt-(--space-5) pt-(--space-4) border-t border-[color:var(--line)]">
                  <span className="text-[9px] font-mono text-[color:var(--ink-muted)] block mb-(--space-2)">Connected Systems:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {agent.connectedSystems.map((sys, sIdx) => (
                      <span key={sIdx} className="px-(--space-2) py-0.5 rounded-(--radius-xs) border text-[9px] font-mono font-bold transition-colors bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink-muted)]">
                        {sys}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 2. Internal Manager CC Section */}
      <section id="manager-cc" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div
            className="grid gap-(--space-5) md:gap-(--space-6) w-full max-w-(--container-max) mx-auto items-center"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          >

            {/* Left copy column */}
            <div className="space-y-6">

              <ReplyHeadline>can my manager stay in the loop?</ReplyHeadline>

              <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
                Every agent can have a dedicated internal manager automatically copied on relevant email threads. Managers get visibility into what the agent is doing without needing to manually trigger the workflow.
              </p>

              <div className="p-(--space-4) rounded-(--radius-md) border transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                <span className="font-display font-bold text-[color:var(--action)] text-sm block">Visibility without manual follow-up</span>
                <p className="text-xs text-[color:var(--ink-muted)] leading-normal mt-(--space-1)">
                  No approval gates or tedious intervention queues. Managers stay informed via native CC threads while agents execute operations completely in the background.
                </p>
              </div>
            </div>

            {/* Right: Simulated CC thread mockup (7 cols) */}
            <div className="rounded-(--radius-md) border p-(--space-5) space-y-(--space-5) transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-raised)]">
              <div className="flex items-center justify-between border-b pb-(--space-3) transition-colors border-[color:var(--line)]">
                <span className="text-xs font-mono font-bold text-[color:var(--ink-muted)]">Automated Transparency Thread</span>
                <span className="inline-flex items-center gap-1.5 px-(--space-2) py-0.5 rounded-(--radius-xs) border text-[10px] font-mono bg-[color:var(--done-tint)] border-[color:var(--done)] text-[color:var(--done)]">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>SYNCHRONIZED_OK</span>
                </span>
              </div>

              {/* Email Mockup */}
              <div className="rounded-(--radius-md) border p-(--space-4) space-y-(--space-3) font-mono text-xs transition-colors duration-150 bg-[color:var(--surface-100)] border-[color:var(--line)]">
                <div className="space-y-1.5 text-[11px] text-[color:var(--ink-muted)] border-b pb-(--space-3) transition-colors border-[color:var(--line)]">
                  <div>
                    <span className="text-[color:var(--ink-muted)]">From:</span> <span className="text-[color:var(--ink-muted)]">vendor@company.com</span>
                  </div>
                  <div>
                    <span className="text-[color:var(--ink-muted)]">To:</span> <span className="text-[color:var(--action)] font-bold">finance-agent@company.com</span>
                  </div>
                  <div>
                    <span className="text-[color:var(--ink-muted)]">CC:</span> <span className="text-[color:var(--action)] font-bold">finance.manager@company.com</span>
                  </div>
                  <div className="pt-1.5">
                    <span className="text-[color:var(--ink-muted)]">Subject:</span> <span className="font-semibold text-[color:var(--ink)]">Invoice update required</span>
                  </div>
                </div>

                <div className="text-[11px] font-sans p-(--space-2) rounded-(--radius-xs) border transition-colors bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink-muted)]">
                  <p>&ldquo;Hi Agent, please register our updated shipment ledger code INV-9021 in the accounting ERP.&rdquo;</p>
                </div>
              </div>

              {/* Progress Steps list for cc thread */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-mono text-[color:var(--ink-muted)] block">Operational Timeline Output:</span>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Agent handled request', desc: 'Read & parsed INV-9021 code' },
                    { label: 'ERP updated', desc: 'Committed ledger entry record' },
                    { label: 'Manager copied', desc: 'CC\'d finance.manager@' },
                    { label: 'Response sent', desc: 'Emailed reply receipt' }
                  ].map((step, sIdx) => (
                    <div key={sIdx} className="flex items-start gap-2.5 p-(--space-3) rounded-(--radius-sm) border font-mono transition-colors duration-150 bg-[color:var(--surface-100)] border-[color:var(--line)]">
                      <CheckCircle2 className="h-4.5 w-4.5 text-[color:var(--done)] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold block text-[color:var(--ink)]">{step.label}</span>
                        <span className="text-[9px] text-[color:var(--ink-muted)]">{step.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
