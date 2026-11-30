import ReplyHeadline from './ReplyHeadline';
import { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Terminal, Layers, Database, Globe, Users } from 'lucide-react';
import { SANDBOX_STAGES } from '../data';

export default function InteractiveDemo() {

  const [emailBody, setEmailBody] = useState<string>(
    `Hi Agent,\n\nPlease check shipment MS-4821, update the invoice status in our ERP, and send back the latest payment summary.\n\nThanks,\nAnita`
  );

  const [isRunning, setIsRunning] = useState(false);
  const [currentStageIndex, setCurrentStageIndex] = useState(-1);
  const [logs, setLogs] = useState<string[]>([]);
  const [showFinalCard, setShowFinalCard] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    if (currentStageIndex < SANDBOX_STAGES.length - 1) {
      const nextIndex = currentStageIndex + 1;
      const timer = setTimeout(() => {
        setCurrentStageIndex(nextIndex);
        setLogs((prev) => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] ✓ ${SANDBOX_STAGES[nextIndex].label}: ${SANDBOX_STAGES[nextIndex].detail}`
        ]);
      }, 750); // step speed
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setIsRunning(false);
        setShowFinalCard(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isRunning, currentStageIndex]);

  const handleRunAgent = () => {
    setIsRunning(true);
    setCurrentStageIndex(0);
    setLogs([`[${new Date().toLocaleTimeString()}] 🚀 Initiating autonomous agent pipeline...`]);
    setShowFinalCard(false);
    // Add first step
    setLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] ✓ ${SANDBOX_STAGES[0].label}: ${SANDBOX_STAGES[0].detail}`
    ]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setCurrentStageIndex(-1);
    setLogs([]);
    setShowFinalCard(false);
    setEmailBody(
      `Hi Agent,\n\nPlease check shipment MS-4821, update the invoice status in our ERP, and send back the latest payment summary.\n\nThanks,\nAnita`
    );
  };

  return (
    <section
      id="agent-sandbox"
      className="relative py-(--space-7) md:py-(--space-8) lg:py-(--space-9) border-t transition-colors duration-150 bg-[color:var(--surface-raised)] text-[color:var(--ink)] border-[color:var(--line)]"
    >

      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-(--space-4) mb-(--space-8)">
          <ReplyHeadline>can I try an agent?</ReplyHeadline>
          <p className="text-sm sm:text-base transition-colors duration-150 text-[color:var(--ink-muted)]">
            Send a simulated email and watch Hello Agent run the background task across mock channels.
          </p>
        </div>

        {/* Sandbox Content Container (3 Columns on Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1.1fr_1fr] gap-(--space-5) items-stretch w-full max-w-(--container-max) mx-auto">

          {/* COLUMN 1: Email Composer */}
          <div className="rounded-(--radius-md) border p-(--space-5) flex flex-col justify-between transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-raised)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-(--space-3) transition-colors duration-150 border-[color:var(--line)]">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-(--radius-full) bg-[color:var(--routed-tint)]" />
                  <span className="text-xs font-bold text-[color:var(--ink-muted)] font-mono">Email Composer</span>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-(--space-1) text-xs text-[color:var(--ink-muted)] hover:text-[color:var(--action)] transition-colors font-mono cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Form Input fields */}
              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex items-center gap-(--space-2) border-b py-1.5 transition-colors duration-150 border-[color:var(--line)]">
                  <span className="text-[color:var(--ink-muted)] w-12">From:</span>
                  <span className="text-[color:var(--ink-muted)]">anita@clientcompany.com</span>
                </div>
                <div className="flex items-center gap-(--space-2) border-b py-1.5 transition-colors duration-150 border-[color:var(--line)]">
                  <span className="text-[color:var(--ink-muted)] w-12">To:</span>
                  <span className="text-[color:var(--action)] font-bold">ops-agent@helloagent.ai</span>
                </div>
                <div className="flex items-center gap-(--space-2) border-b py-1.5 transition-colors duration-150 border-[color:var(--line)]">
                  <span className="text-[color:var(--ink-muted)] w-12">CC:</span>
                  <span className="text-[color:var(--ink-muted)]">manager@clientcompany.com</span>
                </div>
                <div className="flex items-center gap-(--space-2) border-b py-1.5 transition-colors duration-150 border-[color:var(--line)]">
                  <span className="text-[color:var(--ink-muted)] w-12">Subject:</span>
                  <span className="font-semibold text-[color:var(--ink)]">Update shipment and invoice status</span>
                </div>
              </div>

              {/* Editable Body text area */}
              <div className="pt-1">
                <textarea
                  aria-label="Simulated email body"
                  rows={6}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full rounded-(--radius-md) border p-3.5 text-xs leading-relaxed font-sans focus:border-[color:var(--action)] resize-none transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink-muted)]"
                  placeholder="Draft email body here..."
                />
              </div>
            </div>

            <div className="pt-(--space-4) border-t flex items-center justify-between gap-(--space-2) mt-(--space-4) transition-colors duration-150 border-[color:var(--line)]">
              <span className="text-[10px] text-[color:var(--ink-muted)] italic">
                Edit composer prompt text to test.
              </span>
            </div>
          </div>

          {/* COLUMN 2: Agent Runtime Timeline */}
          <div className="rounded-(--radius-md) border p-(--space-5) flex flex-col justify-between transition-colors duration-150 relative overflow-hidden border-[color:var(--line)] bg-[color:var(--surface-raised)]">

            <div className="space-y-5 flex-1">
              {/* Console Header */}
              <div className="flex items-center justify-between border-b pb-(--space-3) transition-colors duration-150 border-[color:var(--line)]">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[color:var(--action)]" />
                  <span className="text-xs font-bold text-[color:var(--ink-muted)] font-mono">Agent activity</span>
                </div>

                <span className="inline-flex items-center">
                  <span className="ha-status ha-status--received">Ready</span>
                </span>
              </div>

              {/* State 1: Idle Placeholder */}
              {currentStageIndex === -1 && !showFinalCard && (
                <div className="h-60 flex flex-col items-center justify-center text-center p-(--space-4) space-y-(--space-3)">
                  <div className="h-11 w-11 rounded-(--radius-md) border flex items-center justify-center text-[color:var(--action)] bg-[color:var(--surface-100)] border-[color:var(--line)]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-xs font-bold text-[color:var(--ink)]">Waiting for an email</h4>
                    <p className="text-[11px] text-[color:var(--ink-muted)] max-w-[220px] mx-auto mt-(--space-1) leading-normal">
                      Run the agent to send the simulated request.
                    </p>
                  </div>
                </div>
              )}

              {/* State 2: Progress Stages list */}
              {currentStageIndex >= 0 && (
                <div className="space-y-2.5 font-mono text-[10px] sm:text-[11px] leading-relaxed max-h-[300px] overflow-y-auto pr-(--space-1)">
                  {SANDBOX_STAGES.map((stage, idx) => {
                    const isActive = idx === currentStageIndex;
                    const isCompleted = idx < currentStageIndex;

                    return (
                      <div
                        key={stage.id}
                        className={`flex items-start gap-2.5 transition-opacity duration-200 ${
                          idx <= currentStageIndex ? 'opacity-100' : 'opacity-20'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-[color:var(--done)] shrink-0 mt-0.5" />
                        ) : isActive ? (
                          <div className="h-4 w-4 rounded-(--radius-full) border border-[color:var(--action)] flex items-center justify-center shrink-0 mt-0.5">
                            <div className="h-1.5 w-1.5 rounded-(--radius-full) bg-[color:var(--routed-tint)]" />
                          </div>
                        ) : (
                          <div className="h-4 w-4 rounded-(--radius-full) border border-[color:var(--line)] shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className={`font-bold block ${isActive ? 'text-[color:var(--action)]' : isCompleted ? 'text-[color:var(--done)]' : 'text-[color:var(--ink-muted)]'}`}>
                            {stage.label}
                          </span>
                          <p className="text-[9px] sm:text-[10px] mt-0.5 leading-snug text-[color:var(--ink-muted)]">{stage.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Run button directly in column 2 bottom */}
            <div className="pt-(--space-4) border-t mt-(--space-4) flex items-center justify-between gap-(--space-2) border-[color:var(--line)]">
              <button
                onClick={handleRunAgent}
                disabled={isRunning}
                className="ha-btn ha-btn--primary w-full"
              >
                <span>Run agent</span>
              </button>
            </div>
          </div>

          {/* COLUMN 3: Connected Systems & Final Response */}
          <div className="rounded-(--radius-md) border p-(--space-5) flex flex-col justify-between transition-colors duration-150 md:col-span-2 lg:col-span-1 border-[color:var(--line)] bg-[color:var(--surface-raised)]">

            <div className="space-y-4 flex-1 flex flex-col">
              {/* Connected System statuses header */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono text-[color:var(--ink-muted)] block font-bold">Connected Systems Status:</span>
                <div className="grid grid-cols-2 gap-(--space-2) text-[9px] font-mono">
                  <div className="flex items-center gap-1 px-2 py-1.5 rounded border bg-[color:var(--surface-100)] border-[color:var(--line)]">
                    <Layers className="h-3 w-3 text-[color:var(--action)] shrink-0" />
                    <span className="truncate">ERP: <strong className="text-[color:var(--done)]">Active</strong></span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1.5 rounded border bg-[color:var(--surface-100)] border-[color:var(--line)]">
                    <Database className="h-3 w-3 text-[color:var(--action)] shrink-0" />
                    <span className="truncate">DB: <strong className="text-[color:var(--done)]">Synced</strong></span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1.5 rounded border bg-[color:var(--surface-100)] border-[color:var(--line)]">
                    <Globe className="h-3 w-3 text-[color:var(--action)] shrink-0" />
                    <span className="truncate">CRM: <strong className="text-[color:var(--ink-muted)]">Online</strong></span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1.5 rounded border bg-[color:var(--surface-100)] border-[color:var(--line)]">
                    <Users className="h-3 w-3 text-[color:var(--action)] shrink-0" />
                    <span className="truncate">CC: <strong className="text-[color:var(--done)]">Enabled</strong></span>
                  </div>
                </div>
              </div>

              <div className="h-[1px] bg-[color:var(--surface-200)]" />

              {/* Bottom Outcome Dispatch display */}
              <div className="flex-1 flex flex-col justify-center">
                {!showFinalCard ? (
                  <div className="rounded-(--radius-md) border border-dashed p-(--space-4) text-center space-y-(--space-2) transition-colors border-[color:var(--line)] bg-[color:var(--surface-100)]">
                    <span className="text-[10px] font-mono text-[color:var(--ink-muted)] block">Response Dispatch Queue</span>
                    <p className="text-[10px] leading-relaxed text-[color:var(--ink-muted)] max-w-[200px] mx-auto">
                      Wait for pipeline execution to complete. The dispatched email response will be shown here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-(--space-3) text-left">
                    <div className="rounded-(--radius-md) border p-(--space-4) space-y-(--space-3) border-[color:var(--line)] bg-[color:var(--surface-100)]">
                      <div className="flex items-center justify-between border-b pb-(--space-2) border-[color:var(--line)]">
                        <span className="ha-status ha-status--done ha-status--pill">Reply sent</span>
                        <span className="text-[9px] font-mono text-[color:var(--ink-muted)]">Example reply ? 1.1s</span>
                      </div>

                      <div className="space-y-(--space-2) text-[11px] text-[color:var(--ink-muted)] leading-relaxed font-sans">
                        <p className="font-semibold text-[color:var(--ink-muted)]">Hi Anita,</p>
                        <p>Shipment MS-4821 is currently <strong className="text-[color:var(--action)] font-semibold">In Transit</strong>.</p>
                        <p>I have updated the invoice status in the ERP as <strong className="text-[color:var(--done)] font-semibold">Partially Paid</strong>.</p>

                        <div className="grid grid-cols-1 gap-(--space-1) p-(--space-2) rounded-(--radius-xs) border font-mono text-[9px] bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink)]">
                          <div>Pending amount: <strong className="text-[color:var(--action)]">₹24,000</strong></div>
                          <div>Due date: <strong>18 July 2026</strong></div>
                        </div>

                        <p className="text-[10px] text-[color:var(--ink-muted)] leading-snug">I have copied your internal manager on this thread.</p>
                        <p className="font-mono text-[10px] text-[color:var(--ink-muted)]">Regards,<br />Hello Agent</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-(--space-4) border-t mt-(--space-4) text-center transition-colors duration-150 border-[color:var(--line)]">
              <span className="text-[10px] font-mono text-[color:var(--ink-muted)] block">
                🔒 MUTUAL ENCRYPTION SECURED
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
