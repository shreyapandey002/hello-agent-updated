import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronDown, Moon, SunMedium, X } from 'lucide-react';
import { Search, Copy, Check } from '../components/mailbox/MailboxIcons';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Sidebar } from '../components/mailbox/Sidebar';
import { ThreadList } from '../components/mailbox/ThreadList';
import { ThreadView } from '../components/mailbox/ThreadView';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../ThemeContext';
import { mailboxLayout } from '../designTokens';
import { getEmailMessage, getMailboxes, getThread, getThreads, type EmailListItem, type Mailbox, type MessageItem, type ThreadDetails, type ThreadFilter, type ThreadItem } from '../services/mailboxApi';

const DEFAULT_SIDEBAR_WIDTH = mailboxLayout['sidebar-width'];
const DEFAULT_LIST_WIDTH = mailboxLayout['list-width'];
const SIDEBAR_MIN_WIDTH = 200;
const LIST_MIN_WIDTH = 320;
const THREAD_MIN_WIDTH = 360;

function clampSidebarWidth(value: number, viewportWidth: number) {
  const maxSidebarPercentWidth = viewportWidth * 0.4;
  const maxSidebarWidth = Math.max(SIDEBAR_MIN_WIDTH, maxSidebarPercentWidth);
  return Math.min(Math.max(value, SIDEBAR_MIN_WIDTH), maxSidebarWidth);
}

function clampListWidth(value: number, viewportWidth: number, sidebarWidth: number) {
  const maxListWidth = Math.max(LIST_MIN_WIDTH, viewportWidth - sidebarWidth - THREAD_MIN_WIDTH);
  return Math.min(Math.max(value, LIST_MIN_WIDTH), maxListWidth);
}

function readLocalNumber(key: string, fallback: number) {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (!rawValue) return fallback;
    const parsed = Number(rawValue);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readLocalBoolean(key: string, fallback: boolean) {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (rawValue === null) return fallback;
    return rawValue === 'true';
  } catch {
    return fallback;
  }
}

export default function MailboxPage() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const params = useParams();
  const searchParams = new URLSearchParams(location.search);
  const mailboxQuery = searchParams.get('mailbox') || 'all';
  const searchTerm = searchParams.get('q') || '';
  const filterValue = searchParams.get('filter');
  const filter: ThreadFilter = filterValue === 'unread' || filterValue === 'replied' || filterValue === 'needs_attention'
    ? filterValue
    : 'all';
  const folderValue = searchParams.get('folder');
  const folder: 'all' | 'incoming' | 'sent' = folderValue === 'incoming' || folderValue === 'sent'
    ? folderValue
    : 'all';
  const [mailboxes, setMailboxes] = useState<Mailbox[]>([]);
  const [threads, setThreads] = useState<Array<ThreadItem | EmailListItem>>([]);
  const [selectedThread, setSelectedThread] = useState<ThreadDetails | null>(null);
  const [selectedThreadMessages, setSelectedThreadMessages] = useState<MessageItem[]>([]);
  const [agentFilter, setAgentFilter] = useState('all');
  const [listLoading, setListLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);
  const [threadError, setThreadError] = useState('');
  const [mailboxError, setMailboxError] = useState('');
  const [listRetryKey, setListRetryKey] = useState(0);
  const [threadRetryKey, setThreadRetryKey] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => readLocalBoolean('hello-agent-mailbox-sidebar-collapsed', false));
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => readLocalNumber('hello-agent-mailbox-sidebar-width', DEFAULT_SIDEBAR_WIDTH));
  const [listWidth, setListWidth] = useState<number>(() => readLocalNumber('hello-agent-mailbox-list-width', DEFAULT_LIST_WIDTH));
  const [copiedInbox, setCopiedInbox] = useState(false);
  const [copyToast, setCopyToast] = useState('');
  const [inboxMenuOpen, setInboxMenuOpen] = useState(false);
  const [isMobileLayout, setIsMobileLayout] = useState<boolean>(() => typeof window !== 'undefined' ? window.innerWidth < mailboxLayout['breakpoint-md'] : false);
  const [draggingDivider, setDraggingDivider] = useState<string | null>(null);
  const dragRef = useRef<{ divider: 'sidebar' | 'list'; startX: number; startWidth: number; pointerId: number } | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const threadRequestId = useRef(0);
  const threadsRef = useRef(threads);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const inboxSwitcherRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const priorSidebarCollapsed = useRef<boolean | null>(null);
  threadsRef.current = threads;

  useEffect(() => {
    const handleResize = () => {
      setIsMobileLayout(window.innerWidth < mailboxLayout['breakpoint-md']);
      setSidebarWidth((current) => clampSidebarWidth(current, window.innerWidth));
      setListWidth((current) => clampListWidth(current, window.innerWidth, sidebarWidth));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarWidth]);

  const stopDrag = () => {
    const cleanup = dragCleanupRef.current;
    if (cleanup) {
      cleanup();
      dragCleanupRef.current = null;
    }

    dragRef.current = null;
    setDraggingDivider(null);
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
  };

  useEffect(() => {
    if (!draggingDivider) {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      return;
    }

    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    return () => {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [draggingDivider]);

  useEffect(() => {
    return () => {
      stopDrag();
    };
  }, []);

  useEffect(() => {
    if (priorSidebarCollapsed.current !== null) return;
    try {
      window.localStorage.setItem('hello-agent-mailbox-sidebar-collapsed', String(sidebarCollapsed));
    } catch {
      // ignore storage access issues
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hello-agent-mailbox-sidebar-width', String(sidebarWidth));
    } catch {
      // ignore storage access issues
    }
  }, [sidebarWidth]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hello-agent-mailbox-list-width', String(listWidth));
    } catch {
      // ignore storage access issues
    }
  }, [listWidth]);

  const selectedThreadId = params.threadId ? Number(params.threadId) : null;
  useEffect(() => {
    if (selectedThreadId) {
      if (priorSidebarCollapsed.current === null) {
        priorSidebarCollapsed.current = sidebarCollapsed;
        setSidebarCollapsed(true);
      }
    } else if (priorSidebarCollapsed.current !== null) {
      setSidebarCollapsed(priorSidebarCollapsed.current);
      priorSidebarCollapsed.current = null;
    }
  }, [selectedThreadId, sidebarCollapsed]);

  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName || '')) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  useEffect(() => {
    if (!inboxMenuOpen) return;
    const handleOutsideClick = (event: PointerEvent) => {
      if (!inboxSwitcherRef.current?.contains(event.target as Node)) setInboxMenuOpen(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInboxMenuOpen(false);
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [inboxMenuOpen]);

  useEffect(() => () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
  }, []);
  const threadSelectionKey = `${folder}:${selectedThreadId ?? ''}`;
  const threadSelectionKeyRef = useRef(threadSelectionKey);
  threadSelectionKeyRef.current = threadSelectionKey;
  const isDark = theme === 'dark';
  const allInboxCounts = useMemo(() => ({
    incoming_count: mailboxes.reduce((sum, mailbox) => sum + mailbox.incoming_count, 0),
    sent_count: mailboxes.reduce((sum, mailbox) => sum + mailbox.sent_count, 0),
    total_count: mailboxes.reduce((sum, mailbox) => sum + mailbox.thread_count, 0),
    needs_attention_count: mailboxes.reduce((sum, mailbox) => sum + mailbox.needs_attention_count, 0),
  }), [mailboxes]);
  const selectedMailboxCounts = mailboxQuery === 'all'
    ? allInboxCounts
    : mailboxes.find((mailbox) => mailbox.address === mailboxQuery) || allInboxCounts;
  const selectedFolderCount = filter === 'needs_attention'
    ? selectedMailboxCounts.needs_attention_count
    : folder === 'incoming'
    ? selectedMailboxCounts.incoming_count
    : folder === 'sent'
      ? selectedMailboxCounts.sent_count
      : selectedMailboxCounts.total_count;

  const unreadTotal = useMemo(
    () => mailboxes.reduce((sum, mailbox) => sum + mailbox.unread_count, 0),
    [mailboxes]
  );

  useEffect(() => {
    const loadMailboxes = async () => {
      try {
        setMailboxError('');
        const data = await getMailboxes();
        setMailboxes(data.mailboxes);
      } catch (error) {
        setMailboxError(error instanceof Error ? error.message : 'Unable to load mailboxes');
      }
    };

    loadMailboxes();
  }, [listRetryKey]);

  useEffect(() => {
    let latestRequest = 0;
    const loadThreads = async (showLoading: boolean) => {
      const requestId = ++latestRequest;
      try {
        if (showLoading) setListLoading(true);
        const data = await getThreads({
          mailbox: mailboxQuery,
          q: searchTerm,
          filter: filter === 'replied' ? 'all' : filter,
          folder,
        });
        if (!active || requestId !== latestRequest) return;
        setThreads(folder === 'all' ? data.threads || [] : data.emails || []);
      } catch (error) {
        if (!active || requestId !== latestRequest) return;
        setMailboxError(error instanceof Error ? error.message : 'Unable to load threads');
      } finally {
        if (active && requestId === latestRequest) setListLoading(false);
      }
    };

    let active = true;
    const timer = window.setTimeout(() => loadThreads(true), 300);
    const refreshId = window.setInterval(() => loadThreads(false), 30000);

    return () => {
      active = false;
      window.clearTimeout(timer);
      window.clearInterval(refreshId);
    };
  }, [listRetryKey, mailboxQuery, searchTerm, filter, folder]);

  useEffect(() => {
    const requestId = ++threadRequestId.current;
    const selectionKey = threadSelectionKey;
    let active = true;
    const loadThread = async () => {
      if (!selectedThreadId) {
        setSelectedThread(null);
        setSelectedThreadMessages([]);
        setThreadError('');
        setThreadLoading(false);
        return;
      }

      try {
        setThreadLoading(true);
        setThreadError('');
        if (folder === 'all') {
          const data = await getThread(selectedThreadId);
          if (!active || requestId !== threadRequestId.current || threadSelectionKeyRef.current !== selectionKey) return;
          setSelectedThread(data.thread);
          setSelectedThreadMessages(data.messages);
        } else {
          const data = await getEmailMessage(selectedThreadId);
          if (!active || requestId !== threadRequestId.current || threadSelectionKeyRef.current !== selectionKey) return;
          setSelectedThread(data.thread);
          setSelectedThreadMessages([data.message]);
        }
        const selectedListItem = threadsRef.current.find((item) => item.id === selectedThreadId);
        const refreshMailboxCounts = !selectedListItem
          || ('thread_unread' in selectedListItem ? selectedListItem.thread_unread : selectedListItem.unread);
        if (selectedListItem) {
          setThreads((current) => current.map((item) => {
            if (item.id !== selectedThreadId) return item;
            return 'thread_unread' in item ? { ...item, thread_unread: false } : { ...item, unread: false };
          }));
        }
        if (refreshMailboxCounts) {
          void getMailboxes()
            .then((mailboxData) => {
              if (active && requestId === threadRequestId.current && threadSelectionKeyRef.current === selectionKey) {
                setMailboxes(mailboxData.mailboxes);
              }
            })
            .catch((refreshError) => {
              if (active && requestId === threadRequestId.current && threadSelectionKeyRef.current === selectionKey) {
                setMailboxError(refreshError instanceof Error ? refreshError.message : 'Unable to load mailboxes');
              }
            });
        }
      } catch (error) {
        if (active && requestId === threadRequestId.current && threadSelectionKeyRef.current === selectionKey) {
          setThreadError(error instanceof Error ? error.message : 'Unable to load thread');
        }
      } finally {
        if (active && requestId === threadRequestId.current && threadSelectionKeyRef.current === selectionKey) {
          setThreadLoading(false);
        }
      }
    };

    void loadThread();
    return () => {
      active = false;
      if (requestId === threadRequestId.current) threadRequestId.current += 1;
    };
  }, [selectedThreadId, folder, threadRetryKey]);

  const updateQuery = (key: 'q' | 'filter', value: string) => {
    const nextParams = new URLSearchParams(location.search);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    const queryString = nextParams.toString();
    navigate(`${location.pathname}${queryString ? `?${queryString}` : ''}`, { replace: true });
  };

  const handleSelectMailbox = (value: string) => {
    setInboxMenuOpen(false);
    const nextParams = new URLSearchParams();
    if (value !== 'all') nextParams.set('mailbox', value);
    if (selectedThreadId) {
      if (folder !== 'all') nextParams.set('folder', folder);
    } else {
      if (searchTerm) nextParams.set('q', searchTerm);
      if (filter !== 'all') nextParams.set('filter', filter);
      if (folder !== 'all') nextParams.set('folder', folder);
    }
    const queryString = nextParams.toString();
    navigate(queryString ? `/mailbox?${queryString}` : '/mailbox');
  };

  const handleSelectFolder = (value: 'all' | 'incoming' | 'sent' | 'needs_attention', mailbox: string) => {
    const nextParams = new URLSearchParams();
    if (mailbox !== 'all') nextParams.set('mailbox', mailbox);
    if (searchTerm) nextParams.set('q', searchTerm);
    if (value === 'needs_attention') {
      nextParams.set('filter', 'needs_attention');
    } else {
      if (filter !== 'all' && filter !== 'needs_attention') nextParams.set('filter', filter);
      if (value !== 'all') nextParams.set('folder', value);
    }
    const queryString = nextParams.toString();
    navigate(queryString ? `/mailbox?${queryString}` : '/mailbox');
  };

  const handleSelectThread = (threadId: number) => {
    navigate(`/mailbox/${threadId}${location.search}`);
  };

  const agentOptions = useMemo(() => {
    const uniqueAgents = Array.from(
      new Set(
        threads
          .map((thread) => ('thread_id' in thread ? thread.agent_name : thread.last_agent))
          .filter((agent): agent is string => Boolean(agent))
      )
    );
    return uniqueAgents;
  }, [threads]);

  const navigationThreadIds = useMemo(() => threads.filter((item) => {
    const isEmail = 'thread_id' in item;
    const unread = isEmail ? item.thread_unread : item.unread;
    const replied = isEmail
      ? item.direction === 'outbound' && item.status !== 'failed'
      : item.last_direction === 'outbound' && item.last_status !== 'failed';
    const agent = isEmail ? item.agent_name : item.last_agent;
    return (filter !== 'unread' || unread || item.id === selectedThreadId)
      && (filter !== 'replied' || replied)
      && (agentFilter === 'all' || (agent || '') === agentFilter);
  }).map((item) => item.id), [threads, filter, agentFilter, selectedThreadId]);

  const handleLogout = async () => {
    await logout();
  };

  const selectedMailboxName = mailboxQuery === 'all'
    ? 'All inboxes'
    : (mailboxes.find((mailbox) => mailbox.address === mailboxQuery)?.display_name || mailboxQuery);

  const copyInboxAddress = async () => {
    if (mailboxQuery === 'all') return;
    const address = mailboxQuery;
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const fallback = document.createElement('textarea');
      fallback.value = address;
      fallback.style.position = 'fixed';
      fallback.style.opacity = '0';
      document.body.appendChild(fallback);
      fallback.select();
      document.execCommand('copy');
      fallback.remove();
    }
    setCopiedInbox(true);
    setCopyToast(`Copied ${address}`);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedInbox(false);
      setCopyToast('');
      copyTimerRef.current = null;
    }, 2000);
  };

  const mailboxFolderLabel = folder === 'incoming'
    ? 'Incoming emails'
    : folder === 'sent'
      ? 'Sent emails'
      : filter === 'needs_attention'
        ? 'Needs Attention'
        : 'All conversations';
  const mobileListLayout = isMobileLayout && !selectedThreadId;
  const sidebarPaneWidth = sidebarCollapsed ? 64 : sidebarWidth;

  const beginDrag = (divider: 'sidebar' | 'list', startX: number, startWidth: number, pointerId: number) => {
    dragRef.current = { divider, startX, startWidth, pointerId };
    setDraggingDivider(divider);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    const handlePointerMove = (pointerMoveEvent: PointerEvent) => {
      const dragState = dragRef.current;
      if (!dragState || dragState.pointerId !== pointerMoveEvent.pointerId) {
        return;
      }

      if (pointerMoveEvent.buttons === 0) {
        stopDrag();
        return;
      }

      if (dragState.divider === 'sidebar') {
        const nextWidth = clampSidebarWidth(dragState.startWidth + (pointerMoveEvent.clientX - dragState.startX), window.innerWidth);
        setSidebarWidth(nextWidth);
        setListWidth((current) => clampListWidth(current, window.innerWidth, nextWidth));
      } else {
        const nextWidth = clampListWidth(dragState.startWidth + (pointerMoveEvent.clientX - dragState.startX), window.innerWidth, sidebarWidth);
        setListWidth(nextWidth);
      }
    };

    const handlePointerEnd = (pointerEndEvent: PointerEvent | KeyboardEvent | Event) => {
      if ('pointerId' in pointerEndEvent && dragRef.current && pointerEndEvent.pointerId !== dragRef.current.pointerId) {
        return;
      }
      stopDrag();
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd as EventListener);
      window.removeEventListener('pointercancel', handlePointerEnd as EventListener);
      window.removeEventListener('blur', handlePointerEnd as EventListener);
      window.removeEventListener('keydown', handleEscapeKey as EventListener);
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        stopDrag();
      }
    };

    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd as EventListener);
    window.addEventListener('pointercancel', handlePointerEnd as EventListener);
    window.addEventListener('blur', handlePointerEnd as EventListener);
    window.addEventListener('keydown', handleEscapeKey);
  };

  const handleSidebarResizePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isMobileLayout) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    beginDrag('sidebar', event.clientX, sidebarWidth, event.pointerId);
  };

  const handleListResizePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isMobileLayout) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    beginDrag('list', event.clientX, listWidth, event.pointerId);
  };

  const dividerClasses = 'bg-transparent hover:bg-[var(--surface-200)]';

  const dividerLineClass = 'bg-[var(--surface-200)] group-hover:bg-[var(--focus)] group-[.dragging]:bg-[var(--focus)]';

  return (
    <div className="mb-ui mb-frame flex h-[100dvh] overflow-hidden bg-[var(--surface-100)] text-[color:var(--ink)]">
      {draggingDivider ? (
        <div className="fixed inset-0 z-50" style={{ cursor: 'col-resize' }} />
      ) : null}
      {mailboxError ? (
        <div className="flex min-h-screen items-center justify-center bg-[var(--surface-100)] p-(--space-5)">
          <div className="max-w-md rounded-(--radius-md) border border-[var(--blocked)] bg-[var(--blocked-tint)] p-(--space-5) text-center text-[color:var(--blocked)]">
            <div className="mb-heading font-semibold">Mailbox unavailable</div>
            <div className="mt-(--space-2) mb-small text-[color:var(--blocked)]">{mailboxError}</div>
            <button type="button" onClick={() => setListRetryKey((value) => value + 1)} className="mt-(--space-4) rounded-(--radius-sm) mb-primary px-(--space-3) py-(--space-2)">
              Retry
            </button>
          </div>
        </div>
      ) : (
        <div className="flex h-full min-h-0 min-w-0 w-full flex-col overflow-hidden border-t border-[var(--line)]">
          <header className="mb-topbar relative flex h-14 shrink-0 items-center gap-(--space-3) border-b px-(--space-4) border-[var(--line)] bg-[var(--surface-raised)]">
            <div className="mb-inbox-picker flex min-w-0 items-center gap-(--space-2) mb-small">
              <span className="text-[color:var(--ink-muted)]">Mailbox</span>
              <span className="text-[color:var(--ink-muted)]">›</span>
              <div ref={inboxSwitcherRef} className="relative min-w-0">
                <button
                  type="button"
                  aria-label="Switch inbox"
                  aria-haspopup="listbox"
                  aria-expanded={inboxMenuOpen}
                  onClick={() => setInboxMenuOpen((open) => !open)}
                  className="flex max-w-48 items-center gap-(--space-1) truncate rounded-(--radius-sm) px-(--space-1) py-(--space-1) font-semibold text-[color:var(--ink)] hover:bg-[var(--surface-200)]"
                >
                  <span className="truncate">{selectedMailboxName}</span>
                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 mb-transition ${inboxMenuOpen ? 'rotate-180' : ''} text-[color:var(--ink-muted)]`} />
                </button>
                {inboxMenuOpen ? (
                  <div role="listbox" aria-label="Choose inbox" className="mb-inbox-menu thin-scrollbar absolute left-0 top-full z-50 mt-(--space-2) max-h-80 w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-(--radius-sm) border p-(--space-1) border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)]">
                    <button type="button" role="option" aria-selected={mailboxQuery === 'all'} onClick={() => handleSelectMailbox('all')} className={`flex w-full items-center justify-between gap-(--space-3) rounded-(--radius-xs) px-(--space-3) py-(--space-2) text-left ${mailboxQuery === 'all' ? 'bg-[var(--surface-200)]' : 'hover:bg-[var(--surface-200)]'}`}>
                      <span className="min-w-0"><span className="block truncate mb-small font-medium">All inboxes</span><span className="block truncate mb-label text-[color:var(--ink-muted)]">Every connected inbox</span></span>
                      {mailboxQuery === 'all' ? <Check className="h-4 w-4 shrink-0 text-[color:var(--routed)]" /> : null}
                    </button>
                    {mailboxes.map((mailbox) => {
                      const selected = mailboxQuery === mailbox.address;
                      return (
                        <button key={mailbox.id} type="button" role="option" aria-selected={selected} onClick={() => handleSelectMailbox(mailbox.address)} className={`flex w-full items-center justify-between gap-(--space-3) rounded-(--radius-xs) px-(--space-3) py-(--space-2) text-left ${selected ? 'bg-[var(--surface-200)]' : 'hover:bg-[var(--surface-200)]'}`}>
                          <span className="min-w-0"><span className="block truncate mb-small font-medium">{mailbox.display_name || mailbox.address}</span><span className="block truncate mb-label text-[color:var(--ink-muted)]">{mailbox.address}</span></span>
                          {selected ? <Check className="h-4 w-4 shrink-0 text-[color:var(--routed)]" /> : null}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
              <span title={mailboxQuery === 'all' ? 'Select an inbox to copy its address' : 'Copy inbox address'}>
                <button
                  type="button"
                  disabled={mailboxQuery === 'all'}
                  onClick={() => void copyInboxAddress()}
                  title={mailboxQuery === 'all' ? 'Select an inbox to copy its address' : 'Copy inbox address'}
                  aria-label={mailboxQuery === 'all' ? 'Select an inbox to copy its address' : 'Copy inbox address'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-(--radius-sm) disabled:cursor-not-allowed text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)] hover:text-[color:var(--ink)]"
                >
                  {copiedInbox ? <Check className="h-3.5 w-3.5 text-[color:var(--done)]" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </span>
            </div>
            <div className="mb-search relative mx-auto flex h-9 min-w-0 max-w-2xl flex-1 items-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-200)]">
              <Search className="ml-(--space-3) h-4 w-4 shrink-0 text-[color:var(--ink-muted)]" />
              <input
                ref={searchInputRef}
                value={searchTerm}
                onChange={(event) => updateQuery('q', event.target.value)}
                placeholder="Search mail"
                aria-label="Search mail"
                className="min-w-0 flex-1 bg-transparent px-(--space-2) mb-small outline-none  text-[color:var(--ink)]"
              />
              {searchTerm ? <button type="button" onClick={() => updateQuery('q', '')} aria-label="Clear search" className="mr-(--space-2) text-[color:var(--ink-muted)]"><X className="h-4 w-4" /></button> : <kbd className="mr-(--space-2) rounded-(--radius-xs) border px-(--space-1) py-(--space-1) mb-label border-[var(--line)] text-[color:var(--ink-muted)]">/</kbd>}
            </div>
            <button
              type="button"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-sm) border border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink-muted)] hover:bg-[var(--surface-200)]"
            >
              {isDark ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {copyToast ? <div role="status" aria-live="polite" className="mb-overlay absolute left-4 top-full z-50 mt-(--space-2) rounded-(--radius-sm) border px-(--space-3) py-(--space-2) mb-label border-[var(--line)] bg-[var(--surface-raised)] text-[color:var(--ink)]">{copyToast}</div> : null}
          </header>
          <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
          <div
            className={`relative flex h-full min-h-0 shrink-0 overflow-hidden ${selectedThreadId && isMobileLayout ? 'hidden' : ''}`}
            style={{
              width: mobileListLayout ? `min(${sidebarPaneWidth}px, max(160px, 40vw))` : sidebarPaneWidth,
              minWidth: mobileListLayout ? 0 : sidebarCollapsed ? 64 : undefined,
            }}
          >
            <Sidebar
              mailboxes={mailboxes}
              selectedMailbox={mailboxQuery}
              unreadTotal={unreadTotal}
              user={user}
              onSelectMailbox={handleSelectMailbox}
              onSelectFolder={handleSelectFolder}
              selectedFolder={folder}
              selectedFilter={filter}
              allInboxCounts={allInboxCounts}
              onLogout={handleLogout}
              isCollapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
            />
            {!isMobileLayout && !sidebarCollapsed ? (
              <div
                className={`group absolute right-0 top-0 flex h-full w-(--space-2) cursor-col-resize items-center justify-end mb-transition ${draggingDivider === 'sidebar' ? 'dragging' : ''} ${dividerClasses}`}
                onPointerDown={handleSidebarResizePointerDown}
                onDoubleClick={() => setSidebarWidth(DEFAULT_SIDEBAR_WIDTH)}
                title="Resize sidebar"
                style={{ touchAction: 'none' }}
                onLostPointerCapture={() => stopDrag()}
              >
                <div className={`h-full w-px mb-transition ${dividerLineClass} ${draggingDivider === 'sidebar' ? 'w-[2px]' : ''}`} />
              </div>
            ) : null}
          </div>

          <div
            className={`relative flex h-full min-h-0 min-w-0 overflow-x-hidden ${mobileListLayout ? 'flex-1' : 'shrink-0'} ${selectedThreadId && isMobileLayout ? 'hidden' : ''}`}
              style={mobileListLayout ? undefined : { width: listWidth, maxWidth: selectedThreadId ? `calc(100% - ${sidebarPaneWidth}px - var(--sidebar-width))` : undefined }}
          >
            <ThreadList
              threads={threads}
              folder={folder}
              selectedThreadId={selectedThreadId}
              selectedMailboxLabel={`${selectedMailboxName} · ${mailboxFolderLabel}`}
              totalThreads={selectedFolderCount}
              searchTerm={searchTerm}
              filter={filter}
              agentFilter={agentFilter}
              agentOptions={agentOptions}
              onSearchChange={(value) => updateQuery('q', value)}
              onFilterChange={(value) => updateQuery('filter', value)}
              onAgentFilterChange={setAgentFilter}
              onSelectThread={handleSelectThread}
              onRetry={() => setListRetryKey((value) => value + 1)}
              loading={listLoading}
            />
            {!isMobileLayout ? (
              <div
                className={`group absolute right-0 top-0 flex h-full w-(--space-2) cursor-col-resize items-center justify-end mb-transition ${draggingDivider === 'list' ? 'dragging' : ''} ${dividerClasses}`}
                onPointerDown={handleListResizePointerDown}
                onDoubleClick={() => setListWidth(DEFAULT_LIST_WIDTH)}
                title="Resize conversation list"
                style={{ touchAction: 'none' }}
                onLostPointerCapture={() => stopDrag()}
              >
                <div className={`h-full w-px mb-transition ${dividerLineClass} ${draggingDivider === 'list' ? 'w-[2px]' : ''}`} />
              </div>
            ) : null}
          </div>

          <div className={`flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${(!selectedThreadId && isMobileLayout) ? 'hidden' : ''}`}>
            <ThreadView
              thread={selectedThread}
              messages={selectedThreadMessages}
              loading={threadLoading}
              error={threadError}
              folder={folder}
              onBack={() => navigate('/mailbox' + location.search)}
              onRetry={() => setThreadRetryKey((value) => value + 1)}
              onNavigateThread={(id) => navigate(`/mailbox/${id}${location.search}`)}
              canNavigatePrevious={navigationThreadIds.indexOf(selectedThreadId || -1) > 0}
              canNavigateNext={navigationThreadIds.indexOf(selectedThreadId || -1) >= 0 && navigationThreadIds.indexOf(selectedThreadId || -1) < navigationThreadIds.length - 1}
              previousThreadId={navigationThreadIds[navigationThreadIds.indexOf(selectedThreadId || -1) - 1]}
              nextThreadId={navigationThreadIds[navigationThreadIds.indexOf(selectedThreadId || -1) + 1]}
              isDark={isDark}
            />
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
