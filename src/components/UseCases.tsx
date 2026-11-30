import ReplyHeadline from './ReplyHeadline';
import { useState } from 'react';
import { USE_CASE_TABS } from '../data';
import { CheckCircle } from 'lucide-react';

export default function UseCases() {
  const [activeTabId, setActiveTabId] = useState('operations');

  const currentTab = USE_CASE_TABS.find((tab) => tab.id === activeTabId) || USE_CASE_TABS[0];

  return (
    <section
      id="use-cases"
      className="relative py-(--space-7) md:py-(--space-8) lg:py-(--space-9) border-t transition-colors duration-150 bg-[color:var(--surface-raised)] text-[color:var(--ink)] border-[color:var(--line)]"
    >

      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-(--space-4) mb-(--space-8)">
          <ReplyHeadline>what can agents handle?</ReplyHeadline>
          <p className="text-sm sm:text-base transition-colors duration-150 text-[color:var(--ink-muted)]">
            Click any departmental agent below to see how standard requests are handled autonomously in the background.
          </p>
        </div>

        <div className="flex justify-center mb-(--space-7)">
          <div className="ha-tabs" aria-label="Choose an agent" role="group">
            {USE_CASE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTabId(tab.id)}
                className="ha-tab"
                aria-pressed={activeTabId === tab.id}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Workspace Panel */}
        <div className="rounded-(--radius-md) border p-(--space-5) md:p-(--space-6) transition-colors duration-150 w-full max-w-(--container-max) mx-auto border-[color:var(--line)] bg-[color:var(--surface-raised)]">

          <div
            className="grid gap-6 md:gap-8 w-full"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          >

            {/* Left: Input Email mockup */}
            <div className="rounded-(--radius-md) border p-(--space-5) space-y-(--space-4) transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)]">
              <div className="flex items-center justify-between border-b pb-(--space-2) transition-colors duration-150 border-[color:var(--line)]">
                <span className="text-[10px] font-mono text-[color:var(--ink-muted)]">Inbound Request</span>
                <span className="inline-flex h-2 w-2 rounded-(--radius-full) bg-[color:var(--routed-tint)]" />
              </div>

              <div className="space-y-1.5 text-xs font-mono text-[color:var(--ink-muted)]">
                <div>
                  <span className="text-[color:var(--ink-muted)]">To Agent:</span>{' '}
                  <span className="ha-address">{currentTab.email}</span>
                </div>
                <div>
                  <span className="text-[color:var(--ink-muted)]">Subject:</span>{' '}
                  <span className="text-[color:var(--ink)]">System workflow check</span>
                </div>
              </div>

              <div className="p-(--space-4) rounded-(--radius-md) border text-xs font-sans italic min-h-[100px] flex flex-col justify-between transition-colors duration-150 bg-[color:var(--surface-100)] border-[color:var(--line)] text-[color:var(--ink-muted)]">
                <div>
                  <p className="text-[color:var(--ink-muted)] font-mono text-[10px] mb-(--space-2)">Message Body:</p>
                  <p>&ldquo;{currentTab.incomingRequest}&rdquo;</p>
                </div>
              </div>

              {/* Connected Systems chips */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-[color:var(--ink-muted)] block">Connected Client Systems:</span>
                <div className="flex flex-wrap gap-2">
                  {currentTab.connectedSystems.map((sys, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-(--space-1) rounded-(--radius-xs) border text-[10px] font-mono font-bold transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink-muted)]"
                    >
                      ✓ {sys}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Agent Processing outcome */}
            <div className="rounded-(--radius-md) border p-(--space-5) flex flex-col justify-between relative transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-(--space-2) transition-colors duration-150 border-[color:var(--line)]">
                  <span className="text-[10px] font-mono text-[color:var(--ink-muted)]">Background Runtime Logs</span>
                  <span className="inline-flex items-center gap-1.5 px-(--space-2) py-0.5 rounded-(--radius-xs) text-[9px] font-mono border bg-[color:var(--routed-tint)] border-[color:var(--action)] text-[color:var(--action)]">
                    <span>Example run</span>
                  </span>
                </div>

                {/* Simulated activity log block */}
                <div className="p-3.5 rounded-(--radius-sm) border font-mono text-[11px] space-y-(--space-2) leading-relaxed transition-colors duration-150 bg-[color:var(--surface-100)] border-[color:var(--line)] text-[color:var(--ink-muted)]">
                  <p className="text-[color:var(--action)] font-semibold">&gt;_ Task initiated silently</p>
                  <p className="text-[color:var(--ink-muted)]">{currentTab.backgroundTask}</p>
                  <div className="h-[1px] my-2 bg-[color:var(--surface-raised)]" />
                  <p className="text-[color:var(--done)] font-semibold">&gt;_ Outcome completed</p>
                </div>
              </div>

              {/* Final response summary */}
              <div className="pt-(--space-4) mt-(--space-4) border-t space-y-(--space-3) transition-colors duration-150 border-[color:var(--line)]">
                <span className="text-[10px] font-mono text-[color:var(--ink-muted)] block">Agent Outcome:</span>
                <div className="p-(--space-4) rounded-(--radius-md) border text-xs flex items-center gap-(--space-3) transition-colors duration-150 bg-[color:var(--surface-100)] border-[color:var(--action)] text-[color:var(--ink)]">
                  <div className="p-(--space-2) rounded-(--radius-xs) border text-[color:var(--action)] shrink-0 transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                    <CheckCircle className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-[color:var(--ink)]">Execution Successful</h5>
                    <p className="text-[11px] mt-0.5 font-mono text-[color:var(--ink-muted)]">{currentTab.finalResponse}</p>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
