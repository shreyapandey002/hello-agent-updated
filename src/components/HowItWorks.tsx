import ReplyHeadline from './ReplyHeadline';
import { useState } from 'react';
import { Network, Server, Cpu, Layers, MessageSquare, LineChart, Mail, ArrowRight, Sparkles } from 'lucide-react';

export default function HowItWorks() {
  const [activeChainStep, setActiveChainStep] = useState(0);

  const chainSteps = [
    { label: 'Customer Emails Ops Agent', detail: 'Inbound shipment check' },
    { label: 'Ops Agent Checks Shipment', detail: 'Queries logistics status' },
    { label: 'Finance Agent Checks Invoice', detail: 'Retrieves payment ledger' },
    { label: 'Reporting Agent Compiles Details', detail: 'Prepares structured report' },
    { label: 'Ops Agent Replies with Result', detail: 'Sends completion email response' }
  ];

  const statementCards = [
    { title: 'Agents should have addresses', desc: 'No complex logins. Reach your agent directly through a secure business email address.' },
    { title: 'Agents should receive work', desc: 'Emails with context, logs, invoices, and instructions are converted into background workflows.' },
    { title: 'Agents should run in the background', desc: 'Execute processes autonomously without holding up user attention on-screen.' },
    { title: 'Agents should update systems', desc: 'Write directly back to your ERP, CRM, databases, and custom accounting APIs.' },
    { title: 'Agents should respond with outcomes', desc: 'Deliver detailed completed summaries and receipts back into the conversation thread.' },
    { title: 'Agents should work together', desc: 'Specialized agents communicate and delegate sub-tasks dynamically amongst themselves.' }
  ];

  return (
    <div id="multi-agent-operating-layer" className="divide-y transition-colors duration-300 divide-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">

      {/* 1. Multi-Agent Section */}
      <section id="multi-agent" className="site-route-panel py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>which agent should answer?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Hello Agent supports multi-agent setups where different agents own different workflows and coordinate across email-driven tasks. Complex work does not need one giant agent. It can be handled by a network of specialised agents.
            </p>
            <div className="ha-route site-kit-example">
              <span className="ha-route__meta">Example route</span>
              <div className="ha-route__trail">
                <span className="ha-address">info@acme.helloagent.email</span>
                <span className="ha-status ha-status--routed ha-status--pill">Routed to Sales</span>
              </div>
              <p className="ha-route__why">The request asks for a quote for 40 seats.</p>
            </div>
          </div>

          {/* Collaborative Network Graphic & Chain simulator */}
          <div
            className="grid gap-(--space-5) md:gap-(--space-6) w-full max-w-(--container-max) mx-auto items-stretch"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          >

            {/* Left: Central Orchestration Hub Graphic */}
            <div className="rounded-(--radius-md) border p-(--space-5) md:p-(--space-6) relative flex flex-col justify-between transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)]">

              <div className="flex items-center justify-between border-b pb-(--space-3) transition-colors duration-150 border-[color:var(--line)]">
                <span className="text-[10px] font-mono text-[color:var(--ink-muted)]">Orchestration Mesh Diagram</span>
                <span className="h-1.5 w-1.5 rounded-(--radius-full) bg-[color:var(--routed-tint)]" />
              </div>

              {/* Hub Visual */}
              <div className="relative py-8 flex items-center justify-center min-h-[260px]">

                {/* Orbital lines */}
                <div className="absolute w-56 h-56 border rounded-(--radius-full) border-[color:var(--line)]" />
                <div className="absolute w-40 h-40 border border-dashed rounded-(--radius-full) border-[color:var(--line)]" />

                {/* Central Orchestrator Hub */}
                <div className="relative z-10 h-16 w-16 rounded-(--radius-md) bg-[color:var(--routed-tint)] border border-[color:var(--action)] flex items-center justify-center transition-transform duration-150">
                  <Network className="h-7 w-7 text-[color:var(--ink)]" />
                  <span className="absolute -bottom-6 text-[9px] font-mono font-bold text-[color:var(--action)]">Mesh Hub</span>
                </div>

                {/* Surrounding Node Agents */}
                {[
                  { label: 'Intake', icon: Mail, pos: 'top-2 left-1/2 -translate-x-1/2' },
                  { label: 'Finance', icon: Cpu, pos: 'bottom-2 left-1/2 -translate-x-1/2' },
                  { label: 'Operations', icon: Layers, pos: 'left-2 top-1/2 -translate-y-1/2' },
                  { label: 'Support', icon: MessageSquare, pos: 'right-2 top-1/2 -translate-y-1/2' },
                  { label: 'Reporting', icon: LineChart, pos: 'top-10 left-10' },
                  { label: 'Sales', icon: Server, pos: 'bottom-10 right-10' },
                ].map((node, idx) => {
                  const Icon = node.icon;
                  return (
                    <div
                      key={idx}
                      className={`absolute ${node.pos} flex flex-col items-center group`}
                    >
                      <div className="h-10 w-10 rounded-(--radius-md) border flex items-center justify-center transition-all duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)] group-hover:border-[color:var(--action)] text-[color:var(--ink-muted)]">
                        <Icon className="h-4.5 w-4.5 text-[color:var(--action)]" />
                      </div>
                      <span className="text-[9px] font-mono mt-(--space-1) group-hover:text-[color:var(--action)] transition-colors text-[color:var(--ink-muted)]">{node.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Subtitle */}
              <p className="text-center text-xs text-[color:var(--ink-muted)] font-mono mt-(--space-4)">
                SPECIALIZED NODES COOPERATING ON COMPLEX INBOUND DATAFLOWS
              </p>
            </div>

            {/* Right: Example Interactive Chain Workflow */}
            <div className="rounded-(--radius-md) border p-(--space-5) flex flex-col justify-between transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-raised)]">

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-(--space-2) transition-colors duration-150 border-[color:var(--line)]">
                  <span className="text-[10px] font-mono text-[color:var(--ink-muted)]">Workflow Chain</span>
                  <button
                    onClick={() => setActiveChainStep((prev) => (prev + 1) % chainSteps.length)}
                    className="flex items-center gap-1.5 text-xs text-[color:var(--action)] hover:text-[color:var(--action)] font-mono cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="space-y-4">
                  {chainSteps.map((step, idx) => {
                    const isActive = idx === activeChainStep;
                    const isPassed = idx < activeChainStep;

                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-3 transition-all duration-300 ${
                          isActive ? 'opacity-100 scale-[1.01]' : isPassed ? 'opacity-50' : 'opacity-25'
                        }`}
                      >
                        <div className={`h-6 w-6 rounded-(--radius-full) font-mono text-[10px] font-bold flex items-center justify-center border shrink-0 mt-0.5 ${
                          isActive
                            ? 'bg-[color:var(--action)] text-[color:var(--on-action)] border-transparent'
                            : isPassed
                            ? 'bg-[color:var(--done-tint)] text-[color:var(--done)] border-[color:var(--done)]'
                            : 'bg-[color:var(--surface-raised)] text-[color:var(--ink-muted)] border-[color:var(--line)]'
                        }`}>
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className={`text-xs font-bold leading-tight ${isActive ? 'text-[color:var(--action)]' : 'text-[color:var(--ink)]'}`}>
                            {step.label}
                          </h4>
                          <p className="text-[10px] text-[color:var(--ink-muted)] mt-0.5 leading-snug">{step.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-(--space-5) border-t mt-(--space-5) text-center lg:text-left transition-colors duration-150 border-[color:var(--line)]">
                <span className="text-[11px] text-[color:var(--ink-muted)] italic">
                  Press &ldquo;Next Step&rdquo; to simulate collaborative multi-agent routing.
                </span>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 2. Future of Work Section */}
      <section id="future-of-work" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>how can teams reach their agents?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Business users should not need to learn a new interface for every workflow. They already know how to send email. Hello Agent makes agents reachable, pluggable, and operational today.
            </p>
          </div>

          {/* Bold Statement Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-(--space-5) w-full max-w-(--container-max) mx-auto">
            {statementCards.map((card, idx) => (
              <div
                key={idx}
                id={`statement-card-${idx}`}
                className="ha-card p-(--space-5) rounded-(--radius-md) border transition-all duration-150 space-y-(--space-3) border-[color:var(--line)] bg-[color:var(--surface-raised)] hover:border-[color:var(--action)] hover:bg-[color:var(--surface-200)]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-(--radius-md) border text-[color:var(--action)] transition-colors duration-150 bg-[color:var(--surface-100)] border-[color:var(--line)]">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <h3 className="font-display text-base font-bold transition-colors duration-150 text-[color:var(--ink)]">{card.title}</h3>
                <p className="text-xs sm:text-sm leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">{card.desc}</p>
              </div>
            ))}
          </div>

          {/* Futuristic command network visual caption */}
          <div className="rounded-(--radius-lg) border p-(--space-5) w-full max-w-(--container-max) mx-auto relative overflow-hidden transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)]">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <h4 className="text-xs font-bold font-mono text-[color:var(--ink)]">
                  DELEGATED SYSTEM DISPATCH HUB
                </h4>
                <p className="text-xs text-[color:var(--ink-muted)] leading-normal max-w-2xl">
                  Emails flow seamlessly into custom routing identities where core computational runtimes orchestrate system writes, ledger registers, and thread responses autonomously.
                </p>
              </div>
              <span className="text-[10px] sm:text-xs font-mono font-bold px-3.5 py-1.5 rounded-(--radius-sm) shrink-0 border text-[color:var(--routed)] border-[color:var(--routed)] bg-[color:var(--routed-tint)]">
                MESH_CONNECTED_NODE_ACTIVE
              </span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
