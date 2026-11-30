import ReplyHeadline from './ReplyHeadline';
import { Mail, Server, Cpu, KeyRound, Workflow, Send, Users, ShieldCheck, Check, X } from 'lucide-react';

export default function SecurityComparisonArchitecture() {

  const comparisonData = [
    {
      feature: 'User Interface',
      chatbot: 'User must open a chat window',
      helloAgent: 'User sends a standard email'
    },
    {
      feature: 'Execution Trigger',
      chatbot: 'User must prompt and wait manually',
      helloAgent: 'Agent runs completely in the background'
    },
    {
      feature: 'Session State',
      chatbot: 'Work happens only while user is present',
      helloAgent: 'Work continues without the user waiting on-screen'
    },
    {
      feature: 'Outcome Delivery',
      chatbot: 'Context often stays trapped in chat windows',
      helloAgent: 'Response arrives in the inbox when complete'
    },
    {
      feature: 'System Integrations',
      chatbot: 'Business systems stay disconnected',
      helloAgent: 'ERP, DB, CRM, and tools can be connected'
    },
    {
      feature: 'Multi-Agent Capabilities',
      chatbot: 'Not ideal for complex operational workflows',
      helloAgent: 'Multi-agent workflows coordinate complex tasks'
    }
  ];

  const trustPoints = [
    {
      title: 'Scoped agent instructions',
      desc: 'Define precise department playbooks that restrict what the agent understands and handles.'
    },
    {
      title: 'Allowed system actions',
      desc: 'Control read, write, or lookup access levels on connected databases and tools.'
    },
    {
      title: 'Internal manager visibility',
      desc: 'Managers are automatically marked in CC on all agent responses, providing complete transparency.'
    },
    {
      title: 'Activity logs',
      desc: 'Track every single email received, record fetched, database state updated, and reply sent.'
    },
    {
      title: 'Workflow boundaries',
      desc: 'Establish strict boundaries to ensure the agent never operates outside designated parameters.'
    },
    {
      title: 'Connected-system permissions',
      desc: 'Isolate sensitive ERP or CRM partitions via secured custom endpoint architectures.'
    },
    {
      title: 'Department-specific agents',
      desc: 'Isolate workflows with individual, purpose-built agent email addresses (e.g., ops-agent@).'
    },
    {
      title: 'Custom domains',
      desc: 'Authenticate agents under your corporate sending domain for trusted communication.'
    },
    {
      title: 'Audit-ready logs',
      desc: 'Complete background trace histories available for operational and structural auditing.'
    }
  ];

  const archNodes = [
    { title: 'Email Request', desc: 'Anita emails agent', icon: Mail },
    { title: 'Agent Inbox', desc: 'Dedicated identity', icon: Server },
    { title: 'Agent Runtime', desc: 'Autonomous execution', icon: Cpu },
    { title: 'Instructions', desc: 'Business guardrails', icon: KeyRound },
    { title: 'Connectors', desc: 'ERP / DB lookup', icon: Workflow },
    { title: 'Response Email', desc: 'Final outcome sent', icon: Send },
    { title: 'Manager CC', desc: 'Automatic visibility', icon: Users }
  ];

  return (
    <div id="security-control" className="divide-y transition-colors duration-300 divide-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">

      {/* 1. Product Architecture Section */}
      <section id="architecture-section" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>how do we start with one workflow?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Start with one workflow. Add more agents, more tools, and more connected systems as the operating model grows.
            </p>
          </div>

          {/* Connected Pipeline visual */}
          <div className="w-full max-w-(--container-max) mx-auto rounded-(--radius-lg) border p-(--space-5) md:p-(--space-6) transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)]">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 relative">
              {archNodes.map((node, idx) => {
                const Icon = node.icon;
                return (
                  <div
                    key={idx}
                    className="relative flex flex-col items-center text-center p-(--space-4) rounded-(--radius-md) border transition-all duration-150 group border-[color:var(--line)] bg-[color:var(--surface-raised)] hover:border-[color:var(--line)] text-[color:var(--ink-muted)]"
                  >
                    <div className="h-10 w-10 rounded-(--radius-sm) border flex items-center justify-center mb-(--space-3) transition-transform bg-[color:var(--surface-100)] border-[color:var(--line)]">
                      <Icon className="h-5 w-5 text-[color:var(--action)]" />
                    </div>
                    <h4 className="text-xs font-bold font-mono mb-(--space-1) leading-tight text-[color:var(--ink)]">{node.title}</h4>
                    <p className="text-[10px] text-[color:var(--ink-muted)] font-mono leading-tight">{node.desc}</p>

                    {/* Connecting pipes */}
                    {idx < archNodes.length - 1 && (
                      <div className="hidden lg:block absolute top-[30px] -right-3 w-6 h-[2px] bg-[color:var(--routed-tint)] pointer-events-none" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-(--space-6) pt-(--space-5) border-t text-center border-[color:var(--line)]">
              <span className="font-mono text-[10px] sm:text-xs text-[color:var(--ink-muted)]">
                AUTOMATED INBOUND TO OUTBOUND PIPELINE IS SECURELY SEGREGATED
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Comparison Section */}
      <section id="comparison-section" className="py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>how does it compare?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Why bind your operations inside rigid chat portals when you can let work execute asynchronously where requests naturally arrive?
            </p>
          </div>

          {/* Comparison Table */}
          <div className="w-full max-w-(--container-max) mx-auto overflow-hidden rounded-(--radius-md) border transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-raised)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm font-sans">
                <thead>
                  <tr className="border-b font-mono text-[10px] bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink-muted)]">
                    <th className="p-4 sm:p-5 font-bold w-1/4">Process Feature</th>
                    <th className="p-4 sm:p-5 font-bold w-3/8 border-r border-[color:var(--line)]">Chatbot-style AI</th>
                    <th className="p-(--space-4) sm:p-(--space-5) font-bold text-[color:var(--action)]">Hello Agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-[color:var(--ink-muted)] transition-colors divide-[color:var(--line)] text-[color:var(--ink-muted)]">
                  {comparisonData.map((row, idx) => (
                    <tr key={idx} className="transition-colors hover:bg-[color:var(--surface-raised)]">
                      <td className="p-(--space-4) sm:p-(--space-5) font-bold font-display text-[color:var(--ink)]">{row.feature}</td>
                      <td className="p-(--space-4) sm:p-(--space-5) text-[color:var(--ink-muted)] font-medium border-r border-[color:var(--line)]">
                        <div className="flex items-start gap-2">
                          <X className="h-4 w-4 text-[color:var(--blocked)] shrink-0 mt-0.5" />
                          <span>{row.chatbot}</span>
                        </div>
                      </td>
                      <td className="p-4 sm:p-5 font-semibold text-[color:var(--ink)] bg-[color:var(--routed-tint)]">
                        <div className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-[color:var(--done)] shrink-0 mt-0.5" />
                          <span>{row.helloAgent}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Security & Control Section */}
      <section id="security-control-matrix" data-theme="ink" className="ha-on-brand site-trust-panel py-12 md:py-16 lg:py-24 relative overflow-hidden">

        <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
            <ReplyHeadline>who signs off on what agents do?</ReplyHeadline>
            <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
              Hello Agent can be configured with scoped instructions, allowed actions, connected systems, manager visibility, and workflow boundaries. Agents operate within the rules defined for their business function.
            </p>
            <div className="ha-policy ha-policy--approve site-kit-example">
              <span className="ha-status ha-status--waiting ha-status--pill">Needs approval</span>
              <p className="ha-policy__title">Refund of ?24,000 needs approval.</p>
              <p className="ha-policy__body">The amount exceeds the configured refund limit.</p>
              <p className="ha-policy__evidence">Example policy decision</p>
            </div>
          </div>

          {/* Scoped security points matrix */}
          <div
            className="grid gap-(--space-5) w-full max-w-(--container-max) mx-auto"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          >
            {trustPoints.map((point, idx) => (
              <div
                key={idx}
                id={`trust-point-${idx}`}
                className="ha-card p-(--space-5) rounded-(--radius-md) border transition-all duration-150 space-y-(--space-3) border-[color:var(--line)] bg-[color:var(--surface-raised)] hover:border-[color:var(--action)] hover:bg-[color:var(--surface-raised)]"
              >
                <div className="h-8 w-8 rounded-(--radius-sm) border flex items-center justify-center text-[color:var(--action)] transition-colors bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <h3 className="font-display text-base font-bold transition-colors text-[color:var(--ink)]">{point.title}</h3>
                <p className="text-xs sm:text-sm leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">{point.desc}</p>
              </div>
            ))}
          </div>



        </div>
      </section>

    </div>
  );
}
