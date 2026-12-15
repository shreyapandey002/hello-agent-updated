import { ArrowDownLeft, ArrowUpRight, ChevronDown, RefreshCw } from 'lucide-react';
import type { EmailListItem, ThreadFilter, ThreadItem } from '../../services/mailboxApi';

function formatRelativeTime(value: string | null) {
  if (!value) return 'just now';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'just now';

  const now = new Date();
  const diffMinutes = Math.max(1, Math.round((now.getTime() - date.getTime()) / 60000));
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getDateGroup(value: string | null) {
  if (!value) return 'Older';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Older';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDiff = Math.round((today.getTime() - dateDay.getTime()) / 86400000);
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  if (dayDiff === 0) return 'Today';
  if (dayDiff === 1) return 'Yesterday';
  if (dateDay >= weekStart && dateDay < today) return 'Earlier this week';
  return 'Older';
}

export function ThreadList({
  threads,
  folder,
  selectedThreadId,
  selectedMailboxLabel,
  totalThreads,
  searchTerm,
  filter,
  agentFilter,
  agentOptions,
  onSearchChange,
  onFilterChange,
  onAgentFilterChange,
  onSelectThread,
  onRetry,
  loading,
}: {
  threads: Array<ThreadItem | EmailListItem>;
  folder: 'all' | 'incoming' | 'sent';
  selectedThreadId: number | null;
  selectedMailboxLabel: string;
  totalThreads?: number;
  searchTerm: string;
  filter: ThreadFilter;
  agentFilter: string;
  agentOptions: string[];
  onSearchChange: (value: string) => void;
  onFilterChange: (value: 'all' | 'unread' | 'replied') => void;
  onAgentFilterChange: (value: string) => void;
  onSelectThread: (id: number) => void;
  onRetry: () => void;
  loading: boolean;
}) {
  const isEmail = (item: ThreadItem | EmailListItem): item is EmailListItem => 'thread_id' in item;
  const unreadTotal = threads.filter((item) => isEmail(item) ? item.thread_unread : item.unread).length;
  const repliedTotal = threads.filter((item) => isEmail(item)
    ? item.direction === 'outbound' && item.status !== 'failed'
    : item.last_direction === 'outbound' && item.last_status !== 'failed').length;

  const visibleThreads = threads.filter((item) => {
    const unread = isEmail(item) ? item.thread_unread : item.unread;
    const isReplied = isEmail(item)
      ? item.direction === 'outbound' && item.status !== 'failed'
      : item.last_direction === 'outbound' && item.last_status !== 'failed';
    const agent = isEmail(item) ? item.agent_name : item.last_agent;
    if (filter === 'unread' && !unread && item.id !== selectedThreadId) return false;
    if (filter === 'replied' && !isReplied) return false;
    if (agentFilter !== 'all' && (agent || '') !== agentFilter) return false;
    return true;
  });
  const counterTotal = totalThreads ?? threads.length;
  const groupedThreads = visibleThreads.reduce<Array<{ label: string; items: Array<ThreadItem | EmailListItem> }>>((groups, item) => {
    const date = isEmail(item) ? item.created_at : item.last_message_at;
    const label = getDateGroup(date);
    const existing = groups.find((group) => group.label === label);
    if (existing) existing.items.push(item);
    else groups.push({ label, items: [item] });
    return groups;
  }, []);

  const shell = 'border-[var(--line)] bg-[var(--surface-100)]';
  const muted = 'text-[color:var(--ink-muted)]';
  const strong = 'text-[color:var(--ink)]';

  const rowSelected = 'mb-selected';
  const rowHover = 'hover:bg-[var(--surface-200)]';
  const badgeSuccess = 'border-[var(--done)] bg-[var(--done-tint)] text-[color:var(--done)]';
  const badgeNeutral = 'border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink)]';
  const badgeDanger = 'border-[var(--blocked)] bg-[var(--blocked-tint)] text-[color:var(--blocked)]';

  const getThreadListChips = (thread: ThreadItem) => {
    const isInbound = thread.last_direction !== 'outbound';
    const websiteFormLike = thread.subject.toLowerCase().includes('consultation request') || thread.preview.toLowerCase().includes('preferred slot');

    if (isInbound) {
      return [
        { label: 'Source', value: websiteFormLike ? 'Website form' : 'Email' },
        { label: 'Status', value: 'Received' },
      ];
    }

    return [
      { label: 'Handled by', value: thread.last_agent || 'General/Scheduling Agent' },
      { label: 'Status', value: thread.last_status === 'failed' ? 'Failed' : 'Sent' },
    ];
  };

  return (
    <div className={`flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden ${shell}`}>
      <div className={filter === 'needs_attention' ? 'mb-list-heading mb-attention-heading' : 'mb-list-heading'}>
        <h1 className="mb-title">{filter === 'needs_attention' ? 'Needs attention' : 'Mailbox'}</h1>
        <p className="mb-small text-[color:var(--ink-muted)]">{selectedMailboxLabel}</p>
      </div>
      <div className="mailbox-toolbar shrink-0 border-b px-(--space-3) py-(--space-2) border-[var(--line)]">
        <div className="mailbox-filter-row flex min-w-0 items-center">
          <div className="mailbox-filter-group flex min-w-0 flex-1 flex-nowrap overflow-hidden rounded-(--radius-sm) border p-(--space-1) border-[var(--line)] bg-[var(--surface-200)]" role="group" aria-label="Filter conversations">
            {[
              { label: 'All', shortLabel: 'All', value: 'all' },
              { label: `Unread ${unreadTotal}`, shortLabel: 'Unread', value: 'unread' },
              { label: `Agent replied ${repliedTotal}`, shortLabel: 'Replied', value: 'replied' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onFilterChange(option.value as 'all' | 'unread' | 'replied')}
                aria-pressed={filter === option.value}
                className={`mailbox-filter-option min-w-0 flex-1 truncate rounded-(--radius-xs) px-(--space-2) py-(--space-1) text-center mb-label font-medium mb-transition ${filter === option.value ? 'bg-[var(--routed-tint)] text-[color:var(--ink)]' : 'text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)] hover:text-[color:var(--ink)]'}`}
              >
                <span className="mailbox-filter-label-full">{option.label}</span>
                <span className="mailbox-filter-label-short">{option.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-(--space-2) flex min-w-0 items-center gap-(--space-2)">
          <div className="relative min-w-0 flex-1">
            <select
              value={agentFilter}
              onChange={(event) => onAgentFilterChange(event.target.value)}
              aria-label="Filter by agent"
              className="w-full min-w-0 appearance-none truncate rounded-(--radius-sm) border px-(--space-2) py-(--space-1) pr-(--space-6) mb-label font-medium outline-none border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)]"
            >
              <option value="all">All agents</option>
              {agentOptions.map((agent) => (
                <option key={agent} value={agent}>{agent}</option>
              ))}
            </select>
            <ChevronDown className={`pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${muted}`} />
          </div>
          <button
            type="button"
            onClick={onRetry}
            title="Refresh"
            aria-label="Refresh"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <div className={`shrink-0 whitespace-nowrap text-right mb-label ${muted}`}>
            {visibleThreads.length ? `1–${visibleThreads.length} of ${counterTotal}` : `0 of ${counterTotal}`}
          </div>
        </div>
      </div>

      <div className="thin-scrollbar mailbox-list-container min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain">
        {loading ? (
          <div className="space-y-(--space-2) p-(--space-3)">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-20 animate-pulse rounded-(--radius-md) bg-[var(--surface-200)]" />
            ))}
          </div>
        ) : visibleThreads.length > 0 ? (
          <div className="divide-y divide-[var(--line)]">
            {groupedThreads.map((group) => (
              <section key={group.label}>
                <div className="sticky top-0 z-10 border-b px-(--space-4) py-(--space-1) mb-label font-medium border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink-muted)]">{group.label}</div>
                {group.items.map((item) => {
              const email = isEmail(item) ? item : null;
              const conversation = email ? null : item as ThreadItem;
              const id = item.id;
              const isSelected = id === selectedThreadId;
              const unread = email?.thread_unread ?? conversation?.unread ?? false;
              const direction = email?.direction ?? conversation?.last_direction;
              const status = email ? email.status : conversation?.last_status;
              const agent = email ? email.agent_name : conversation?.last_agent;
              const displayName = email
                ? folder === 'sent'
                  ? (email.to_addr || email.contact_name || email.contact_email || 'Unknown recipient')
                  : (email.from_addr || email.contact_name || email.contact_email || 'Unknown sender')
                : (conversation?.contact_name || conversation?.contact_email || 'Unknown contact');
              const subject = email?.subject || conversation?.subject || 'No subject';
              const preview = email?.preview || conversation?.preview || 'No preview available.';
              const timestamp = email?.created_at || conversation?.last_message_at;
              const mailbox = email?.mailbox || conversation?.mailbox || '';
              const needsAttention = Boolean(conversation?.needs_attention);
              const chips = email
                ? [
                    ...(folder === 'sent' && agent ? [{ label: 'Agent', value: agent }] : []),
                    { label: 'Status', value: status || (folder === 'incoming' ? 'Received' : 'Sent') },
                  ]
                : getThreadListChips(conversation!);
              const badgeTone = status === 'failed'
                ? badgeDanger
                : direction === 'outbound' && status !== 'failed'
                  ? badgeSuccess
                  : badgeNeutral;

              const displayDate = timestamp ? new Date(timestamp) : null;
              const shortTime = displayDate && !Number.isNaN(displayDate.getTime())
                ? displayDate.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
                : '';

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectThread(id)}
                  aria-current={isSelected || undefined}
                  className={`mailbox-thread-row block w-full min-w-0 border-l-2 px-(--space-3) py-(--space-2) text-left box-border mb-transition ${isSelected ? `border-[var(--routed)] ${rowSelected}` : `border-transparent ${rowHover}`}`}
                >
                  <div className="mailbox-row-content min-w-0">
                    <span className={`mailbox-unread-dot ${unread ? 'is-unread' : ''}`} aria-label={unread ? 'Unread' : undefined} />
                    <span className={`mailbox-direction ${muted}`} aria-label={direction === 'outbound' ? 'Sent' : 'Received'}>
                      {direction === 'outbound' ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownLeft className="h-3.5 w-3.5" />}
                    </span>
                    <span className={`mailbox-sender truncate mb-small ${unread ? `font-semibold ${strong}` : muted}`}>{displayName}</span>
                    <span className="mailbox-subject-preview min-w-0 truncate mb-label">
                      <strong className={unread ? strong : muted}>{subject}</strong>
                      <span className={`mailbox-preview ${muted}`}> — {preview}</span>
                    </span>
                    <span className="mailbox-row-chips flex min-w-0 items-center gap-(--space-1)">
                      {chips.slice(0, 2).map((chipItem) => (
                        <span key={`${id}-${chipItem.label}`} title={`${chipItem.label}: ${chipItem.value}`} className={`inline-flex max-w-28 truncate items-center rounded-(--radius-full) border px-(--space-1) py-(--space-1) mb-label font-medium ${chipItem.label === 'Status' ? `mb-status ${badgeTone}` : badgeNeutral}`}>
                          {chipItem.value}
                        </span>
                      ))}
                      {needsAttention ? <span title="Needs attention" className="inline-flex max-w-28 truncate items-center rounded-(--radius-full) border px-(--space-1) py-(--space-1) mb-label font-medium border-[var(--waiting)] bg-[var(--waiting-tint)] text-[color:var(--waiting)]">Needs attention</span> : null}
                    </span>
                    <span className={`mailbox-time mb-meta whitespace-nowrap text-right mb-label ${muted}`} title={timestamp ? new Date(timestamp).toLocaleString() : ''}>{shortTime || formatRelativeTime(timestamp)}</span>
                    <div className="mailbox-stacked-content min-w-0">
                      <div className="flex min-w-0 items-center justify-between gap-(--space-3)">
                        <div className={`min-w-0 truncate mb-small ${unread ? `font-semibold ${strong}` : muted}`}>{subject}</div>
                        <div className={`shrink-0 whitespace-nowrap mb-meta ${muted}`}>{formatRelativeTime(timestamp)}</div>
                      </div>
                      <div className={`mt-(--space-1) truncate mb-small ${unread ? strong : muted}`}><strong>{subject}</strong><span className={muted}> — {preview}</span></div>
                      <div className="mt-(--space-1) flex min-w-0 flex-wrap items-center gap-(--space-1)">
                        {chips.slice(0, 2).map((chipItem) => <span key={`${id}-${chipItem.label}`} className={`inline-flex max-w-full truncate items-center rounded-(--radius-full) border px-(--space-1) py-(--space-1) mb-label font-medium ${chipItem.label === 'Status' ? `mb-status ${badgeTone}` : badgeNeutral}`}>{chipItem.value}</span>)}
                        {needsAttention ? <span className="inline-flex max-w-full truncate items-center rounded-(--radius-full) border px-(--space-1) py-(--space-1) mb-label font-medium border-[var(--waiting)] bg-[var(--waiting-tint)] text-[color:var(--waiting)]">Needs attention</span> : null}
                        <span className={`max-w-full truncate mb-address ${muted}`}>{mailbox}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
                })}
              </section>
            ))}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center p-(--space-5) text-center">
            <div>
              <div className={`mb-heading font-semibold ${strong}`}>{filter === 'needs_attention' ? 'All clear' : folder === 'all' ? 'No conversations yet' : 'No emails yet'}</div>
              <div className={`mt-(--space-2) mb-small ${muted}`}>{filter === 'needs_attention' ? 'No failed or unhandled emails in this inbox.' : 'Try a different inbox or search query.'}</div>
              {filter !== 'needs_attention' && (searchTerm || filter !== 'all' || agentFilter !== 'all') ? (
                <button type="button" onClick={() => { onSearchChange(''); onFilterChange('all'); onAgentFilterChange('all'); }} className="mt-(--space-4) mb-small font-medium text-[color:var(--ink-muted)] hover:text-[color:var(--ink)]">
                  Reset filters
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {!loading && visibleThreads.length === 0 ? (
        <div className={`border-t px-(--space-3) py-(--space-2) text-center mb-label ${muted}`}>
          {searchTerm || filter !== 'all' || agentFilter !== 'all' ? 'No matches found' : folder === 'all' ? 'No conversations available' : 'No emails available'}
        </div>
      ) : null}
    </div>
  );
}
