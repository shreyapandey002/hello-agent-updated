import ReplyHeadline from './ReplyHeadline';
import { FEATURES_LIST } from '../data';
import {
  Mail,
  Zap,
  Paperclip,
  Layers,
  FileJson,
  UserCheck,
  ExternalLink,
  Sliders,
  History,
  ShieldCheck,
  Globe,
  GitMerge,
  Compass,
  Cpu,
  Workflow,
  Send
} from 'lucide-react';

export default function Features() {

  const getIcon = (idx: number) => {
    const size = 'h-4 w-4 text-[color:var(--action)]';
    switch (idx) {
      case 0: return <Mail className={size} />;
      case 1: return <Zap className={size} />;
      case 2: return <Compass className={size} />;
      case 3: return <Paperclip className={size} />;
      case 4: return <Layers className={size} />;
      case 5: return <FileJson className={size} />;
      case 6: return <UserCheck className={size} />;
      case 7: return <Workflow className={size} />;
      case 8: return <GitMerge className={size} />;
      case 9: return <Sliders className={size} />;
      case 10: return <History className={size} />;
      case 11: return <ShieldCheck className={size} />;
      case 12: return <Globe className={size} />;
      case 13: return <Cpu className={size} />;
      case 14: return <ExternalLink className={size} />;
      case 15: return <Send className={size} />;
      case 16: return <FileJson className={size} />;
      case 17: return <UserCheck className={size} />;
      default: return <Zap className={size} />;
    }
  };

  return (
    <section id="features" className="py-(--space-7) md:py-(--space-8) lg:py-(--space-9) border-t overflow-hidden transition-colors duration-150 bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink)]">

      <div className="mx-auto w-full max-w-(--container-max) px-(--space-4) md:px-(--space-5) space-y-(--space-8) relative z-10">

        {/* Header copy */}
        <div className="text-center max-w-3xl mx-auto space-y-(--space-4)">
          <ReplyHeadline>what happens after I hit send?</ReplyHeadline>
          <p className="text-sm sm:text-base leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
            Every technical capability needed to securely capture inbound, parse parameters, query state, update systems, and dispatch complete threads.
          </p>
        </div>

        {/* Feature Bento Grid */}
        <div
          className="grid gap-(--space-5) w-full max-w-(--container-max) mx-auto"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
        >
          {FEATURES_LIST.map((feat, idx) => (
            <div
              key={idx}
              id={`feature-item-${idx}`}
              className="ha-card p-(--space-5) rounded-(--radius-md) border transition-all duration-150 group flex gap-(--space-4) items-start bg-[color:var(--surface-raised)] border-[color:var(--line)] hover:border-[color:var(--line)] hover:bg-[color:var(--surface-raised)]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-(--radius-md) border transition-colors bg-[color:var(--surface-raised)] border-[color:var(--line)]">
                {getIcon(idx)}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-bold transition-colors text-[color:var(--ink)] group-hover:text-[color:var(--action)]">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed transition-colors duration-150 text-[color:var(--ink-muted)]">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
