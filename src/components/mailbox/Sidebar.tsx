import { MailboxLogo } from './MailboxLogo';
import { ChevronDown, Mail, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Inbox, NeedsYou, Settings } from './MailboxIcons';
import { useEffect, useMemo, useState } from 'react';
import type { User } from '../../context/AuthContext';
import type { Mailbox as MailboxType, ThreadFilter } from '../../services/mailboxApi';

function readStoredExpandedGroups(selectedMailbox: string, mailboxes: MailboxType[]) {
  const defaultExpanded: Record<string, boolean> = {
    all: selectedMailbox === 'all',
  };

  mailboxes.forEach((mailbox) => {
    defaultExpanded[mailbox.address] = selectedMailbox === mailbox.address;
  });

  try {
    const rawValue = window.localStorage.getItem('hello-agent-mailbox-expanded-groups');
    if (!rawValue) return defaultExpanded;
    const parsed = JSON.parse(rawValue) as Record<string, boolean> | null;
    if (!parsed || typeof parsed !== 'object') return defaultExpanded;

    return { ...defaultExpanded, ...parsed };
  } catch {
    return defaultExpanded;
  }
}

export function Sidebar({
  mailboxes,
  selectedMailbox,
  unreadTotal,
  user,
  onSelectMailbox,
  onSelectFolder,
  selectedFolder,
  selectedFilter,
  allInboxCounts,
  onLogout,
  isCollapsed,
  onToggleCollapse,
}: {
  mailboxes: MailboxType[];
  selectedMailbox: string;
  unreadTotal: number;
  user: User | null;
  onSelectMailbox: (address: string) => void;
  onSelectFolder: (folder: 'all' | 'incoming' | 'sent' | 'needs_attention', mailbox: string) => void;
  selectedFolder: 'all' | 'incoming' | 'sent';
  selectedFilter: ThreadFilter;
  allInboxCounts: { incoming_count: number; sent_count: number; total_count: number; needs_attention_count: number };
  onLogout: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const shell = 'mb-sidebar bg-[var(--surface-200)]';
  const rowBase = 'hover:bg-[var(--surface-raised)]';
  const selectedRow = 'mb-selected';
  const subtleText = 'text-[color:var(--ink-muted)]';
  const mutedText = 'text-[color:var(--ink-muted)]';
  const chip = 'bg-[var(--surface-200)] text-[color:var(--ink)]';
  const attentionChip = 'bg-[var(--waiting-tint)] text-[color:var(--waiting)]';
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => readStoredExpandedGroups(selectedMailbox, mailboxes));

  useEffect(() => {
    const nextState = readStoredExpandedGroups(selectedMailbox, mailboxes);
    setExpandedGroups((current) => ({ ...nextState, ...current, all: selectedMailbox === 'all' ? true : current.all ?? false }));
  }, [selectedMailbox, mailboxes]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hello-agent-mailbox-expanded-groups', JSON.stringify(expandedGroups));
    } catch {
      // ignore storage access issues
    }
  }, [expandedGroups]);

  const ensureSelectedGroupExpanded = (groupKey: string) => {
    setExpandedGroups((current) => {
      const next = { ...current };
      const groupKeys = ['all', ...mailboxes.map((mailbox) => mailbox.address)];
      groupKeys.forEach((key) => {
        next[key] = key === groupKey ? true : false;
      });
      return next;
    });
  };

  const renderGroupHeader = (
    groupKey: string,
    label: string,
    count: number,
    icon: 'all' | 'mailbox',
    mailboxAddress?: string,
    counts = allInboxCounts,
  ) => {
    const folderItems = [
      { key: 'all', label: 'All conversations', count: counts.total_count },
      { key: 'incoming', label: 'Incoming emails', count: counts.incoming_count },
      { key: 'sent', label: 'Sent emails', count: counts.sent_count },
      { key: 'needs_attention', label: 'Needs attention', count: counts.needs_attention_count },
    ] as const;
    const isSelected = groupKey === 'all' ? selectedMailbox === 'all' : selectedMailbox === mailboxAddress;
    const isExpanded = Boolean(expandedGroups[groupKey]);
    const buttonTextClasses = isSelected ? selectedRow : `${rowBase} ${mutedText}`;

    return (
      <div key={groupKey} className="rounded-(--radius-md)">
        <div className="flex items-center gap-(--space-1)">
          <button
            type="button"
            onClick={() => {
              if (groupKey === 'all') {
                onSelectMailbox('all');
              } else if (mailboxAddress) {
                onSelectMailbox(mailboxAddress);
              }
              ensureSelectedGroupExpanded(groupKey);
            }}
            className={`flex min-w-0 flex-1 items-center justify-between rounded-(--radius-md) px-(--space-3) py-(--space-2) text-left mb-transition ${buttonTextClasses}`}
          >
            <span className="flex min-w-0 flex-1 items-start gap-(--space-2)">
              {icon === 'all' ? <Inbox className="mt-(--space-1) h-4 w-4 shrink-0" /> : <Mail className="mt-(--space-1) h-4 w-4 shrink-0" />}
              <span className={`min-w-0 flex-1 break-words font-medium [overflow-wrap:anywhere] ${label === mailboxAddress ? 'mb-address' : 'mb-small'}`}>{label}</span>
            </span>
            {count > 0 ? (
              <span className={`ml-(--space-2) shrink-0 rounded-(--radius-full) px-(--space-1) py-(--space-1) mb-label font-semibold ${chip}`}>{count}</span>
            ) : null}
          </button>

          <button
            type="button"
            aria-label={isExpanded ? `Collapse ${label}` : `Expand ${label}`}
            onClick={() => {
              setExpandedGroups((current) => ({
                ...current,
                [groupKey]: !Boolean(current[groupKey]),
              }));
            }}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-sm) border mb-transition border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-raised)]"
          >
            <ChevronDown className={`h-4 w-4 mb-transition ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {isExpanded ? (
          <div className="mt-(--space-1) space-y-(--space-1) pl-(--space-3)">
            {folderItems.map((folder) => {
              const isActive = groupKey === 'all'
                ? selectedMailbox === 'all' && (folder.key === 'needs_attention' ? selectedFilter === 'needs_attention' : selectedFolder === folder.key && selectedFilter !== 'needs_attention')
                : selectedMailbox === mailboxAddress && (folder.key === 'needs_attention' ? selectedFilter === 'needs_attention' : selectedFolder === folder.key && selectedFilter !== 'needs_attention');
              const folderCount = folder.count;

              return (
                <button
                  key={`${groupKey}-${folder.key}`}
                  type="button"
                  onClick={() => {
                    if (groupKey === 'all') {
                      onSelectFolder(folder.key, 'all');
                    } else if (mailboxAddress) {
                      onSelectFolder(folder.key, mailboxAddress);
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-(--radius-sm) px-(--space-2) py-(--space-1) text-left mb-small mb-transition ${isActive ? selectedRow : `${rowBase} ${mutedText}`}`}
                >
                  <span className="min-w-0 break-words">{folder.label}</span>
                  <span className={`rounded-(--radius-full) px-(--space-1) py-(--space-1) mb-label font-semibold ${folder.key === 'needs_attention' ? attentionChip : chip}`}>{folderCount}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  };

  if (isCollapsed) {
    return (
      <aside className={`flex h-full min-w-0 flex-col ${shell}`} style={{ width: 64 }}>
        <div className="flex shrink-0 items-center justify-center border-b px-(--space-2) py-(--space-3) border-[var(--line)]">
          <button
            type="button"
            title="Expand mailbox sidebar"
            aria-label="Expand mailbox sidebar"
            onClick={onToggleCollapse}
            className="inline-flex h-8 w-8 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>

        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-(--space-2)">
          <MailboxLogo mark />
          <div className="flex flex-col items-center gap-(--space-2)">
            <button
              type="button"
              title="All inboxes"
              aria-label="All inboxes"
              onClick={() => {
                onSelectMailbox('all');
                ensureSelectedGroupExpanded('all');
              }}
              className={`relative inline-flex h-9 w-9 items-center justify-center rounded-(--radius-sm) border ${selectedMailbox === 'all' ? 'border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink)]' : 'border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]'}`}
            >
              <Inbox className="h-4 w-4" />
              {unreadTotal > 0 ? (
                <span className={`absolute -right-1 -top-1 rounded-(--radius-full) px-(--space-1) py-(--space-1) mb-label font-semibold ${chip}`}>
                  {unreadTotal > 99 ? '99+' : unreadTotal}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              title="Needs Attention"
              aria-label="Needs attention"
              onClick={() => onSelectFolder('needs_attention', 'all')}
              className={`relative inline-flex h-9 w-9 items-center justify-center rounded-(--radius-sm) border ${selectedFilter === 'needs_attention' ? 'border-[var(--waiting)] bg-[var(--waiting-tint)] text-[color:var(--waiting)]' : 'border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]'}`}
            >
              <NeedsYou className="h-4 w-4" />
              {allInboxCounts.needs_attention_count > 0 ? (
                <span className={`absolute -right-1 -top-1 rounded-(--radius-full) px-(--space-1) py-(--space-1) mb-label font-semibold ${attentionChip}`}>
                  {allInboxCounts.needs_attention_count > 99 ? '99+' : allInboxCounts.needs_attention_count}
                </span>
              ) : null}
            </button>

            {mailboxes.map((mailbox) => (
              <button
                key={mailbox.id}
                type="button"
                title={mailbox.display_name || mailbox.address}
                aria-label={mailbox.display_name || mailbox.address}
                onClick={() => {
                  onSelectMailbox(mailbox.address);
                  ensureSelectedGroupExpanded(mailbox.address);
                }}
                className={`relative inline-flex h-9 w-9 items-center justify-center rounded-(--radius-sm) border ${selectedMailbox === mailbox.address ? 'border-[var(--line)] bg-[var(--surface-200)] text-[color:var(--ink)]' : 'border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]'}`}
              >
                <Mail className="h-4 w-4" />
                {mailbox.unread_count > 0 ? (
                  <span className={`absolute -right-1 -top-1 rounded-(--radius-full) px-(--space-1) py-(--space-1) mb-label font-semibold ${chip}`}>
                    {mailbox.unread_count > 99 ? '99+' : mailbox.unread_count}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="shrink-0 border-t p-(--space-2) border-[var(--line)]">
          <div className="flex flex-col items-center gap-(--space-2)">
            <button
              type="button"
              aria-label="Logout"
              title="Logout"
              onClick={onLogout}
              className="inline-flex h-8 w-8 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className={`flex h-full min-w-0 flex-col ${shell}`}>
      <div className="flex shrink-0 items-center justify-between gap-(--space-3) border-b px-(--space-4) py-(--space-3) border-[var(--line)]">
        <div className="flex min-w-0 items-center gap-(--space-3)">
          <MailboxLogo />
          <MailboxLogo mark compact />
        </div>

        <button
          type="button"
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          onClick={onToggleCollapse}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-(--space-3) py-(--space-4)">
        {renderGroupHeader('all', 'All inboxes', unreadTotal, 'all')}
        <div className={`mb-(--space-2) mt-(--space-4) px-(--space-2) mb-label font-semibold ${subtleText}`}>Inboxes</div>
        <div className="space-y-(--space-2)">
          {mailboxes.map((mailbox) => renderGroupHeader(
            mailbox.address,
            mailbox.display_name || mailbox.address,
            mailbox.unread_count,
            'mailbox',
            mailbox.address,
            {
              incoming_count: mailbox.incoming_count,
              sent_count: mailbox.sent_count,
              total_count: mailbox.thread_count,
              needs_attention_count: mailbox.needs_attention_count,
            },
          ))}
        </div>
      </div>

      <div className="shrink-0 border-t p-(--space-4) border-[var(--line)]">
        <div className="flex items-center justify-between gap-(--space-3)">
          <div className="min-w-0 flex-1">
            <div className="truncate mb-small font-semibold text-[color:var(--ink)]">{user?.name || 'Hello Agent user'}</div>
            <div title={user?.email || ''} className={`truncate mb-address ${subtleText}`}>
              {user?.email || ''}
            </div>
          </div>
          <div className="flex items-center gap-(--space-2)">
            <button
              type="button"
              aria-label="Logout"
              title="Logout"
              onClick={onLogout}
              className="inline-flex items-center gap-(--space-1) rounded-(--radius-sm) border px-(--space-2) py-(--space-1) mb-label font-medium border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)] hover:bg-[var(--surface-raised)]"
            >
              <Settings className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
