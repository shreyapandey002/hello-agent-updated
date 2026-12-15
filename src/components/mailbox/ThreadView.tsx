import { designInk } from '../../designTokens';
import { MailboxLogo } from './MailboxLogo';
import { ChevronDown, ChevronLeft, ChevronRight, FileText, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { AlertTriangle, Copy, Check, Paperclip, Routed } from './MailboxIcons';
import { useEffect, useMemo, useState } from 'react';
import type { MessageItem, ThreadDetails } from '../../services/mailboxApi';

const agentColors = ['indigo', 'clay', 'plum', 'ochre', 'slate', 'rose'];

function agentGlyphColor(name: string) {
  const index = Array.from(name.toLowerCase()).reduce((sum, letter) => sum + letter.codePointAt(0)!, 0);
  return `var(--agent-${agentColors[index % agentColors.length]})`;
}

function formatMessageTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown time';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatDetailedMessageTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown time';
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatRouteReason(value: string | null) {
  if (!value?.trim()) return 'Not recorded';

  const normalized = value.trim();
  if (normalized.toLowerCase() === 'llm fallback') return 'Classified by AI';
  if (normalized.toLowerCase() === 'rule: erp keywords') return 'Matched ERP keywords';
  if (normalized.toLowerCase().startsWith('rule: ')) {
    const reason = normalized.slice(6);
    return reason.charAt(0).toUpperCase() + reason.slice(1);
  }

  return normalized;
}

function stripHtml(value: string | null | undefined) {
  if (!value) return '';
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildWordBoundedPreview(value: string | null | undefined) {
  const compact = String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!compact) return '';

  const maxLength = 220;
  if (compact.length <= maxLength) return compact;

  const truncated = compact.slice(0, maxLength).trimEnd();
  const lastSpace = truncated.lastIndexOf(' ');
  const safeSlice = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated.slice(0, maxLength);

  return `${safeSlice.trimEnd()}…`;
}

type MessageViewTab = 'Rendered' | 'Text' | 'Headers';

function readMessageViewTab(): MessageViewTab {
  try {
    const value = window.localStorage.getItem('hello-agent-mailbox-message-tab');
    return value === 'Text' || value === 'Headers' ? value : 'Rendered';
  } catch {
    return 'Rendered';
  }
}

function getWebsiteFormRows(message: MessageItem, thread: ThreadDetails) {
  const metadata = message.metadata || {};
  const fallback: Record<string, string> = {};
  (message.body_text || '').split(/\r?\n/).forEach((line) => {
    const match = line.match(/^([^:]+):\s*(.*)$/);
    if (match) fallback[match[1].trim().toLowerCase()] = match[2].trim();
  });

  const rows: Array<[string, string]> = [
    ['Name', thread.contact_name || fallback.name || ''],
    ['Email', message.from_addr || fallback.email || ''],
    ['Company', String(metadata.company_name || fallback.company || '')],
    ['Primary email workflow', String(metadata.primary_email_workflow || fallback['primary email workflow'] || '')],
    ['Monthly email volume', String(metadata.monthly_email_volume || fallback['monthly email volume'] || '')],
    ['Preferred slot', [metadata.consultation_date || fallback['consultation date'], metadata.consultation_time || fallback['consultation time']].filter(Boolean).join(' ')],
  ];

  return {
    rows: rows.filter(([, value]) => Boolean(value)),
    useCase: String(metadata.use_case || fallback['use case'] || ''),
  };
}

function renderEmailHtml(html: string, isDark: boolean) {
  const color = designInk[isDark ? 'ink' : 'paper'];
  const baseStyles = `<style>html,body{margin:0;padding:0;background:transparent!important;color:${color}!important;font-family:system-ui,sans-serif!important;font-size:15px!important;line-height:22px!important}body{padding:8px;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style>`;
  if (/<head\b[^>]*>/i.test(html)) {
    return html.replace(/<head\b[^>]*>/i, (head) => `${head}${baseStyles}`);
  }
  return `<!doctype html><html><head>${baseStyles}</head><body>${html}</body></html>`;
}

function formatAttachmentSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getMessageChips(message: MessageItem, thread: ThreadDetails) {
  const isInbound = message.direction === 'inbound';
  const isWebsiteForm = message.metadata?.source === 'website_form';

  if (isInbound) {
    return [
      { label: 'Source', value: isWebsiteForm ? 'Website form' : 'Email' },
      { label: 'Status', value: 'Received' },
    ];
  }

  return [
    { label: 'Handled by', value: message.agent_name || 'General/Scheduling Agent' },
    { label: 'Status', value: message.status === 'failed' ? 'Failed' : 'Sent' },
  ];
}

function readDetailsVisibility() {
  try {
    return window.localStorage.getItem('hello-agent-mailbox-details-open') !== 'false';
  } catch {
    return true;
  }
}

export function ThreadView({
  thread,
  messages,
  loading,
  error,
  folder,
  onRetry,
  onBack,
  onNavigateThread,
  canNavigatePrevious,
  canNavigateNext,
  previousThreadId,
  nextThreadId,
  isDark,
}: {
  thread: ThreadDetails | null;
  messages: MessageItem[];
  loading: boolean;
  error: string;
  folder: 'all' | 'incoming' | 'sent';
  onRetry: () => void;
  onBack: () => void;
  onNavigateThread: (id: number) => void;
  canNavigatePrevious: boolean;
  canNavigateNext: boolean;
  previousThreadId?: number;
  nextThreadId?: number;
  isDark: boolean;
}) {
  const shell = 'bg-[var(--surface-raised)] text-[color:var(--ink)]';
  const border = 'border-[var(--line)]';
  const soft = 'text-[color:var(--ink-muted)]';
  const strong = 'text-[color:var(--ink)]';
  const card = 'border-[var(--line)] bg-[var(--surface-raised)]';
  const isIndividualEmail = folder !== 'all';

  const orderedMessages = useMemo(
    () => [...messages].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()),
    [messages]
  );

  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [recipientExpandedIds, setRecipientExpandedIds] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<MessageViewTab>(readMessageViewTab);
  const [detailsOpen, setDetailsOpen] = useState(readDetailsVisibility);
  const [copiedField, setCopiedField] = useState('');
  const orderedMessageIds = orderedMessages.map((message) => message.id).join(',');

  const getCompactWebsiteSummary = (message: MessageItem) => {
    const metadata = message.metadata || {};
    const company = metadata.company_name || '';
    const workflow = metadata.primary_email_workflow || metadata.use_case || '';
    const volume = metadata.monthly_email_volume || '';
    const date = metadata.consultation_date || '';
    const time = metadata.consultation_time || '';

    const values = [
      company ? `Company: ${company}` : '',
      workflow ? `Workflow: ${workflow}` : '',
      volume ? `Volume: ${volume}` : '',
      date || time ? `Slot: ${[date, time].filter(Boolean).join(' ')}` : '',
    ].filter(Boolean);

    return values.join(' · ');
  };

  useEffect(() => {
    if (!orderedMessages.length) {
      setExpandedIds(new Set());
      return;
    }

    const lastMessageId = orderedMessages[orderedMessages.length - 1]?.id;
    setExpandedIds(new Set(lastMessageId ? [lastMessageId] : []));
  }, [thread?.id, orderedMessageIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hello-agent-mailbox-details-open', String(detailsOpen));
    } catch {
      // ignore storage access issues
    }
  }, [detailsOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hello-agent-mailbox-message-tab', activeTab);
    } catch {
      // ignore storage access issues
    }
  }, [activeTab]);

  const detailMessage = [...orderedMessages].reverse().find((message) => expandedIds.has(message.id)) || orderedMessages[orderedMessages.length - 1];
  const threadSummary = [
    thread?.received_at ? `Received at ${thread.received_at}` : null,
    thread?.handled_by ? `Handled by ${thread.handled_by}` : null,
    `${orderedMessages.length} messages`,
  ].filter((value): value is string => Boolean(value)).join(' · ');
  const copyDetailValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const fallback = document.createElement('textarea');
      fallback.value = value;
      fallback.style.position = 'fixed';
      fallback.style.opacity = '0';
      document.body.appendChild(fallback);
      fallback.select();
      document.execCommand('copy');
      fallback.remove();
    }
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(''), 1200);
  };

  const expandAll = () => setExpandedIds(new Set(orderedMessages.map((message) => message.id)));
  const collapseAll = () => setExpandedIds(new Set());

  if (loading) {
    return (
      <div className={`flex h-full min-h-0 min-w-0 items-center justify-center overflow-hidden p-(--space-5) ${shell}`}>
        <div className={`space-y-(--space-4) text-center ${soft}`}>
          <MailboxLogo mark />
          <div>Loading conversation…</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex h-full min-h-0 min-w-0 items-center justify-center overflow-hidden p-(--space-5) ${shell}`}>
        <div className="max-w-md rounded-(--radius-md) border border-[var(--blocked)] bg-[var(--blocked-tint)] p-(--space-5) text-center text-[color:var(--blocked)]">
          <div className="mb-(--space-2) flex justify-center"><AlertTriangle className="h-6 w-6" /></div>
          <div className="font-semibold">Unable to load this thread</div>
          <div className="mt-(--space-2) mb-small text-[color:var(--blocked)]">{error}</div>
          <button type="button" onClick={onRetry} className="mt-(--space-4) rounded-(--radius-sm) mb-primary px-(--space-3) py-(--space-2)">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className={`flex h-full min-h-0 min-w-0 items-center justify-center overflow-hidden p-(--space-5) text-center ${shell}`}>
        <div>
          <div className={`mb-heading font-semibold ${strong}`}>Select a conversation</div>
          <div className={`mt-(--space-2) mb-small ${soft}`}>Choose a thread to read the full email history.</div>
        </div>
      </div>
    );
  }

  const detailSourceAction = `${detailMessage?.metadata?.source || ''} ${detailMessage?.metadata?.action || ''}`.toLowerCase();
  const detailLabels = [
    detailSourceAction.includes('resched') ? 'reschedule' : '',
    detailSourceAction.includes('treaty') ? 'treaty-review' : '',
    detailSourceAction.includes('booking') || detailSourceAction.includes('consultation') || detailSourceAction.includes('website_form') ? 'booking' : '',
    detailSourceAction.includes('reply') ? 'customer-reply' : '',
    detailSourceAction.includes('general') || detailSourceAction.includes('info') ? 'general-info' : '',
  ].filter(Boolean);

  return (
    <div className={`flex h-full min-h-0 min-w-0 flex-col overflow-hidden ${shell}`}>
      <div className={`min-w-0 shrink-0 border-b px-(--space-3) py-(--space-2) ${border}`}>
        <div className="flex min-w-0 flex-wrap items-center gap-(--space-2)">
          <button type="button" onClick={onBack} title="Back to inbox" aria-label="Back to inbox" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="mb-thread-title min-w-0 flex-1">
            <div className="truncate mb-heading" title={orderedMessages[0]?.subject || thread.subject || 'No subject'}>{orderedMessages[0]?.subject || thread.subject || 'No subject'}</div>
            {threadSummary ? <div className={`truncate mb-label ${soft}`} title={threadSummary}>{threadSummary}</div> : null}
          </div>
          <div className="flex shrink-0 items-center rounded-(--radius-full) border p-(--space-1) border-[var(--line)] bg-[var(--surface-200)]" role="tablist" aria-label="Message view">
            {(['Rendered', 'Text', 'Headers'] as const).map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={`rounded-(--radius-full) px-(--space-2) py-(--space-1) mb-label font-medium mb-transition ${activeTab === tab ? 'bg-[var(--routed-tint)] text-[color:var(--ink)]' : soft}`}>{tab}</button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-(--space-1)">
            <button type="button" disabled={!canNavigatePrevious} onClick={() => previousThreadId && onNavigateThread(previousThreadId)} title="Previous thread" aria-label="Previous thread" className="inline-flex h-8 w-8 items-center justify-center rounded-(--radius-sm) border disabled:cursor-not-allowed border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" disabled={!canNavigateNext} onClick={() => nextThreadId && onNavigateThread(nextThreadId)} title="Next thread" aria-label="Next thread" className="inline-flex h-8 w-8 items-center justify-center rounded-(--radius-sm) border disabled:cursor-not-allowed border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <button type="button" onClick={() => setDetailsOpen((value) => !value)} title={detailsOpen ? 'Hide details' : 'Show details'} aria-expanded={detailsOpen} aria-label={detailsOpen ? 'Hide details' : 'Show details'} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]">
            {detailsOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          </button>
        </div>
        <div className="mt-(--space-1) flex min-w-0 items-center justify-between gap-(--space-2)">
          <div className={`truncate mb-label ${soft}`} title={thread.mailbox}><span className="mb-address">{thread.mailbox}</span> · {folder === 'all' ? `${orderedMessages.length} messages` : 'Individual email'}</div>
          {folder === 'all' ? <div className="flex shrink-0 gap-(--space-1)"><button type="button" onClick={expandAll} className={`rounded-(--radius-xs) px-(--space-2) py-(--space-1) mb-label ${soft}`}>Expand all</button><button type="button" onClick={collapseAll} className={`rounded-(--radius-xs) px-(--space-2) py-(--space-1) mb-label ${soft}`}>Collapse all</button></div> : null}
        </div>
      </div>

      <div className="mb-reading-grid flex min-h-0 min-w-0 flex-1 overflow-hidden">
      <div className={`${isIndividualEmail ? 'min-h-0 min-w-0 flex-1 overflow-hidden p-(--space-5)' : 'mr-(--space-2) min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain p-(--space-5)'} thin-scrollbar`}>
        <div className={isIndividualEmail ? 'flex h-full min-h-0 min-w-0 flex-col' : 'space-y-(--space-3)'}>
          {orderedMessages.map((message, index) => {
            const isInbound = message.direction === 'inbound';
            const isExpanded = expandedIds.has(message.id);
            const isWebsiteForm = message.metadata?.source === 'website_form';
            const senderName = isInbound ? (thread.contact_name || thread.contact_email || 'Customer') : 'Hello Agent';
            const senderEmail = message.from_addr || (isInbound ? thread.contact_email : 'ai@helloagent.email') || 'unknown@example.com';
            const bodyText = message.body_text || stripHtml(message.body_html) || 'No message content.';
            const strippedBodyText = stripHtml(bodyText);
            const previewText = buildWordBoundedPreview(strippedBodyText);
            const compactWebsiteSummary = isWebsiteForm ? getCompactWebsiteSummary(message) : '';
            const websiteForm = isWebsiteForm ? getWebsiteFormRows(message, thread) : null;
            const chips = getMessageChips(message, thread);
            const badgeTone = isInbound
              ? 'border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink)]'
              : message.status === 'failed'
                ? 'border-[var(--blocked)] bg-[var(--blocked-tint)] text-[color:var(--blocked)]'
                : 'border-[var(--done)] bg-[var(--done-tint)] text-[color:var(--done)]';
            const glyphName = isInbound ? senderName : message.agent_name || thread.handled_by || senderName;
            const initial = Array.from(String(glyphName).trim())[0]?.toUpperCase() || 'A';

            return (
              <div key={message.id} className={isIndividualEmail ? 'flex min-h-0 min-w-0 flex-1 flex-col' : 'relative min-w-0 pl-(--space-6)'}>
                {!isIndividualEmail && index < orderedMessages.length - 1 ? (
                  <div className="absolute left-[15px] top-0 h-full w-px bg-[var(--surface-200)]" />
                ) : null}
                {!isIndividualEmail ? (
                  <div className="absolute left-0 top-3 h-4 w-4 rounded-(--radius-full) border-2 border-[var(--line)] bg-[var(--routed-tint)]" />
                ) : null}

                <div className={`${isIndividualEmail ? 'flex min-h-0 min-w-0 flex-1 flex-col' : 'min-w-0 '} overflow-hidden rounded-(--radius-md) border ${card}`}>
                  <button
                    type="button"
                    onClick={() => setExpandedIds((current) => {
                      const next = new Set(current);
                      if (next.has(message.id)) {
                        next.delete(message.id);
                      } else {
                        next.add(message.id);
                      }
                      return next;
                    })}
                    aria-expanded={isExpanded}
                    className="w-full shrink-0 text-left"
                  >
                    <div className="flex min-w-0 flex-wrap items-start justify-between gap-(--space-3) p-(--space-4)">
                      <div className="flex min-w-0 items-start gap-(--space-3)">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center mb-label font-semibold ${isInbound ? 'mb-contact-glyph' : 'mb-agent-glyph'}`}
                          style={isInbound ? undefined : { backgroundColor: agentGlyphColor(glyphName) }}
                          aria-hidden="true"
                        >
                          {initial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className={`break-words mb-small font-semibold [overflow-wrap:anywhere] ${strong}`}>{senderName} <span className={`mb-address ${soft}`}>&lt;{senderEmail}&gt;</span></div>
                          <div className="mt-(--space-1) flex min-w-0 flex-wrap items-center gap-(--space-2)">
                            {chips.map((chip) => (
                              <span key={`${message.id}-${chip.label}`} className={`inline-flex min-w-0 max-w-full flex-wrap items-center gap-(--space-1) rounded-(--radius-full) border px-(--space-2) py-(--space-1) mb-label font-medium ${chip.label === 'Status' ? `mb-status ${badgeTone}` : 'border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink)]'}`}>
                                <span className="text-current">{chip.label}:</span>
                                <span className="break-words [overflow-wrap:anywhere]">{chip.value}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-(--space-2) mb-label text-[color:var(--ink-muted)]">
                        <span className={`mb-meta ${soft}`}>{formatMessageTime(message.created_at)}</span>
                        <ChevronDown className={`h-4 w-4 mb-transition ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                  </button>

                  <div className={`border-t px-(--space-4) py-(--space-1) mb-label ${border}`}>
                    <button type="button" onClick={() => setRecipientExpandedIds((current) => {
                      const next = new Set(current);
                      if (next.has(message.id)) next.delete(message.id);
                      else next.add(message.id);
                      return next;
                    })} className={`flex max-w-full items-center gap-(--space-1) text-left mb-address ${soft}`} aria-expanded={recipientExpandedIds.has(message.id)}>
                      <span className={recipientExpandedIds.has(message.id) ? 'break-all' : 'truncate'} title={message.to_addr || 'Unknown recipient'}>to {message.to_addr || 'Unknown recipient'}</span>
                      <ChevronDown className={`h-3 w-3 shrink-0 mb-transition ${recipientExpandedIds.has(message.id) ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {!isExpanded ? (
                    <div className="border-t px-(--space-4) pb-(--space-3) pt-(--space-2) mb-small border-[var(--line)] text-[color:var(--ink-muted)]">
                      {isWebsiteForm ? (
                        <p className="break-words leading-snug [overflow-wrap:anywhere]">
                          {compactWebsiteSummary || previewText}
                        </p>
                      ) : (
                        <p className="break-words leading-snug [overflow-wrap:anywhere]">
                          {previewText}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className={`${isIndividualEmail ? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden' : ''} border-t px-(--space-4) py-(--space-4) ${border}`}>
                      <div className={`${isIndividualEmail ? '-ml-4 -mr-2 -mb-4 min-h-0 flex-1 overflow-y-auto overscroll-y-contain thin-scrollbar' : ''} min-w-0 overflow-x-hidden`}>
                        <div className="min-w-0">
                          {activeTab === 'Text' ? (
                            <pre className="whitespace-pre-wrap break-words rounded-(--radius-sm) p-(--space-4) mb-meta mb-small  [overflow-wrap:anywhere] bg-[var(--surface-200)] text-[color:var(--ink)]">{bodyText}</pre>
                          ) : activeTab === 'Headers' ? (
                            <div className="space-y-(--space-3)">
                              <dl className="overflow-hidden rounded-(--radius-sm) border mb-small border-[var(--line)] divide-[var(--line)]">
                                {[
                                  ['Message ID', message.provider_email_id || '—'],
                                  ['Direction', message.direction],
                                  ['Status', message.status || '—'],
                                  ['From', message.from_addr || '—'],
                                  ['To', message.to_addr || '—'],
                                  ['Subject', message.subject || thread.subject || '—'],
                                  ['Date', Number.isNaN(new Date(message.created_at).getTime()) ? message.created_at : new Date(message.created_at).toISOString()],
                                  ['Agent', message.agent_name || '—'],
                                  ['Source', String(message.metadata?.source || '—')],
                                ].map(([label, value]) => {
                                  const copyKey = `${message.id}-${label}`;
                                  return (
                                    <div key={label} className="group grid grid-cols-[minmax(6rem,0.35fr)_minmax(0,1fr)_1.5rem] items-center gap-(--space-3) border-b px-(--space-3) py-(--space-2) last:border-b-0 border-[var(--line)]">
                                      <dt className={`mb-label ${soft}`}>{label}</dt>
                                      <dd className={`min-w-0 break-words [overflow-wrap:anywhere] ${['Message ID', 'Date'].includes(label) ? 'mb-meta' : ['From', 'To'].includes(label) ? 'mb-address' : 'mb-small'} ${strong}`}>{value || '—'}</dd>
                                      <button type="button" onClick={() => void copyDetailValue(copyKey, value || '—')} aria-label={`Copy ${label}`} title={copiedField === copyKey ? 'Copied' : `Copy ${label}`} className="inline-flex h-6 w-6 items-center justify-center rounded-(--radius-xs) opacity-0 mb-transition group-hover:opacity-100 group-focus-within:opacity-100 text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]">
                                        {copiedField === copyKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                      </button>
                                    </div>
                                  );
                                })}
                              </dl>
                              <details className="rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-200)]">
                                <summary className={`cursor-pointer px-(--space-3) py-(--space-2) mb-label font-medium ${soft}`}>Metadata JSON</summary>
                                <pre className="whitespace-pre-wrap [overflow-wrap:anywhere] border-t p-(--space-3) mb-meta mb-label leading-5 border-[var(--line)] text-[color:var(--ink-muted)]">{JSON.stringify(message.metadata || {}, null, 2)}</pre>
                              </details>
                            </div>
                          ) : websiteForm ? (
                            <div className="rounded-(--radius-sm) border p-(--space-4) border-[var(--line)] bg-[var(--surface-raised)]">
                              <div className="grid grid-cols-[minmax(7rem,0.35fr)_minmax(0,1fr)] gap-x-(--space-4) gap-y-(--space-2)">
                                {websiteForm.rows.map(([label, value]) => (
                                  <div key={label} className="contents">
                                    <div className={`mb-small ${soft}`}>{label}</div>
                                    <div className={`min-w-0 break-words mb-small font-normal [overflow-wrap:anywhere] ${strong}`}>{value}</div>
                                  </div>
                                ))}
                              </div>
                              {websiteForm.useCase ? <div className="mt-(--space-3) border-t pt-(--space-3) border-[var(--line)]"><div className={`mb-(--space-1) mb-small ${soft}`}>Use case</div><div className={`whitespace-pre-wrap break-words mb-small font-normal  [overflow-wrap:anywhere] ${strong}`}>{websiteForm.useCase}</div></div> : null}
                            </div>
                          ) : message.body_html ? (
                            <iframe
                              title="Rendered email content"
                              sandbox="allow-same-origin"
                              srcDoc={renderEmailHtml(message.body_html, isDark)}
                              onLoad={(event) => {
                                const iframe = event.currentTarget;
                                const document = iframe.contentDocument;
                                if (document) {
                                  const bodyHeight = document.body?.scrollHeight || 0;
                                  const overflowingRootHeight = document.documentElement.scrollHeight > iframe.clientHeight
                                    ? document.documentElement.scrollHeight
                                    : 0;
                                  iframe.style.height = `${Math.max(180, bodyHeight, overflowingRootHeight)}px`;
                                }
                              }}
                              className="min-h-[180px] w-full border-0 bg-transparent"
                              style={{ height: 240 }}
                            />
                          ) : (
                            <div className="min-w-0 whitespace-pre-wrap break-words mb-small  [overflow-wrap:anywhere] text-[color:var(--ink)]">
                              {bodyText}
                            </div>
                          )}

                          {activeTab === 'Rendered' && message.metadata.attachments?.length ? (
                            <div className="mt-(--space-4) space-y-(--space-2)">
                              <div className={`flex items-center gap-(--space-2) mb-label font-semibold ${soft}`}>
                                <Paperclip className="h-3.5 w-3.5" />
                                Attachments ({message.metadata.attachments.length})
                              </div>
                              <div className="flex flex-wrap gap-(--space-2)">
                                {message.metadata.attachments.map((attachment) => {
                                  const emailId = message.provider_email_id || message.metadata.email_id;
                                  const attachmentUrl = emailId
                                    ? `/api/attachment?${new URLSearchParams({
                                        email_id: emailId,
                                        attachment_id: attachment.id,
                                      }).toString()}`
                                    : undefined;
                                  const fileType = attachment.content_type.split('/').pop()?.toUpperCase() || 'FILE';

                                  return (
                                    <a
                                      key={attachment.id}
                                      href={attachmentUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      aria-disabled={!attachmentUrl}
                                      onClick={!attachmentUrl ? (event) => event.preventDefault() : undefined}
                                      className={`flex min-w-0 max-w-full items-center gap-(--space-3) rounded-(--radius-sm) border px-(--space-3) py-(--space-2) border-[var(--line)] bg-[var(--surface-200)] hover:bg-[var(--surface-200)] ${!attachmentUrl ? 'cursor-not-allowed' : ''}`}
                                    >
                                      <FileText className="h-5 w-5 shrink-0 text-[color:var(--ink-muted)]" />
                                      <span className="min-w-0">
                                        <span className={`block break-all mb-label font-medium ${strong}`}>{attachment.filename}</span>
                                        <span className={`mt-(--space-1) block mb-label ${soft}`}>
                                          {fileType} · {formatAttachmentSize(attachment.size)}
                                        </span>
                                      </span>
                                    </a>
                                  );
                                })}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {detailsOpen ? (
        <aside className={`mailbox-details-panel min-h-0 shrink-0 flex-col overflow-y-auto border-l px-(--space-4) py-(--space-4) ${border} bg-[var(--surface-raised)]`} aria-label="Message details">
          {detailMessage ? <>
            <section className={`border-b pb-(--space-4) ${border}`}>
              <h3 className={`mb-(--space-3) mb-label font-semibold ${strong}`}>Message</h3>
              <div className="mb-(--space-3) flex items-center gap-(--space-2)">
                <span className={`mb-status rounded-full px-(--space-2) py-(--space-1) mb-label ${detailMessage.status === 'failed' ? 'bg-[var(--blocked-tint)] text-[color:var(--blocked)]' : detailMessage.direction === 'inbound' ? 'bg-[var(--surface-200)]' : 'bg-[var(--done-tint)] text-[color:var(--done)]'}`}>
                  {detailMessage.status === 'failed' ? 'Failed' : detailMessage.direction === 'inbound' ? 'Received' : 'Sent'}
                </span>
              </div>
              <dl className="space-y-(--space-2) mb-label">
                <div><dt className={soft}>From</dt><dd className={`mt-(--space-1) break-all mb-address ${strong}`}>{detailMessage.from_addr || 'Unknown sender'}</dd></div>
                <div><dt className={soft}>To</dt><dd className={`mt-(--space-1) break-all mb-address ${strong}`}>{detailMessage.to_addr || 'Unknown recipient'}</dd></div>
                <div><dt className={soft}>At</dt><dd className={`mt-(--space-1) mb-meta ${strong}`}>{formatDetailedMessageTime(detailMessage.created_at)}</dd></div>
              </dl>
            </section>
            <section className="mb-routing">
              <h3 className={`mb-(--space-3) mb-label font-semibold ${strong}`}><Routed className="h-4 w-4" /> Routing</h3>
              <dl className="space-y-(--space-2) mb-label">
                <div><dt className={soft}>Received at</dt><dd className={`mt-(--space-1) break-all mb-address ${strong}`}>{thread?.received_at || 'Not recorded'}</dd></div>
                <div><dt className={soft}>Handled by</dt><dd className={`mt-(--space-1) break-words ${strong}`}>{thread?.handled_by || 'Not recorded'}</dd></div>
                <div><dt className={soft}>Routing reason</dt><dd className={`mt-(--space-1) break-words ${strong}`}>{formatRouteReason(thread?.route_reason ?? null)}</dd></div>
              </dl>
            </section>
            <section className={`border-b py-(--space-4) ${border}`}>
              <h3 className={`mb-(--space-3) mb-label font-semibold ${strong}`}>Identifiers</h3>
              {[
                ['Msg', detailMessage.provider_email_id || detailMessage.metadata?.email_id || '—'],
                ['Thread', String(thread.id)],
              ].map(([label, value]) => (
                <div key={label} className="mb-(--space-3) last:mb-0">
                  <div className={`mb-label ${soft}`}>{label}</div>
                  <div className="mt-(--space-1) flex min-w-0 items-center gap-(--space-1)">
                    <span className={`min-w-0 flex-1 truncate mb-meta ${strong}`} title={value}>{value}</span>
                    <button type="button" onClick={() => void copyDetailValue(label, value)} aria-label={`Copy ${label}`} title={copiedField === label ? 'Copied' : `Copy ${label}`} className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-(--radius-xs) text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]">
                      {copiedField === label ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
              ))}
            </section>
            <section className="py-(--space-4)">
              <h3 className={`mb-(--space-3) mb-label font-semibold ${strong}`}>Labels</h3>
              <div className="flex flex-wrap gap-(--space-1)">
                {detailLabels.length ? detailLabels.map((label) => <span key={label} className="rounded-(--radius-xs) border px-(--space-2) py-(--space-1) mb-label border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink-muted)]">{label}</span>) : <span className={`mb-label ${soft}`}>No labels</span>}
              </div>
            </section>
          </> : null}
        </aside>
      ) : null}
      </div>

      <div className={`shrink-0 border-t px-(--space-5) py-(--space-3) text-center mb-label ${soft} ${border}`}>
        {folder === 'all' ? 'Read-only view of agent conversations' : 'Read-only view of this email'}
      </div>
    </div>
  );
}
