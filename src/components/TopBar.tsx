import React, { useState, useRef, useEffect } from 'react';
import { Bell, Menu, Search, CheckCheck, Plus } from 'lucide-react';
import { ReminderItem, UserProfile, ViewId } from '../types';

interface TopBarProps {
  activeView: ViewId;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
  reminders: ReminderItem[];
  onMarkAllRead: () => void;
  onAddReminder: (title: string, dueLabel: string) => void;
  user: UserProfile | null;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}

const VIEW_TITLES: Record<ViewId, string> = {
  dashboard: 'Dashboard',
  books: 'Reference Books',
  papers: 'Previous Papers',
  repeated: 'Repeated Questions',
  shortcuts: 'Shortcuts & Tricks',
  mentor: 'Mentor',
  ai: 'AI Clarification',
  notes: 'Short Notes',
  profile: 'Student Profile',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  reminders,
  onMarkAllRead,
  onAddReminder,
  user,
  onOpenProfile,
  onOpenAuth,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [newReminder, setNewReminder] = useState('');
  const [newDue, setNewDue] = useState('Tomorrow · 7:00 PM');
  const popoverRef = useRef<HTMLDivElement>(null);

  const unreadCount = reminders.filter((r) => !r.read).length;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.trim()) return;
    onAddReminder(newReminder.trim(), newDue.trim() || 'Upcoming');
    setNewReminder('');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E4E7F1] bg-white/95 px-4 backdrop-blur-md sm:px-6 dark:border-[#1E2942] dark:bg-[#0F1629]/95">
      {/* Left: mobile menu + view title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-[#475569] hover:bg-[#F3F5FB] lg:hidden dark:text-[#CBD5E1] dark:hover:bg-[#1E2942]"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate font-display text-lg font-bold tracking-tight text-[#11182E] whitespace-nowrap dark:text-white">
          {VIEW_TITLES[activeView]}
        </h1>
      </div>

      {/* Center: global search */}
      <div className="hidden max-w-md flex-1 md:block">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search subjects, books, papers, notes..."
            className="w-full rounded-lg border border-[#E4E7F1] bg-[#F7F8FC] py-2 pl-9 pr-3 text-sm text-[#11182E] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#232D48] dark:bg-[#151F38] dark:text-white dark:placeholder:text-[#64748B]"
          />
        </label>
      </div>

      {/* Right: notifications + account */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications and reminders"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E7F1] bg-white text-[#475569] transition-colors hover:bg-[#F3F5FB] dark:border-[#232D48] dark:bg-[#151F38] dark:text-[#CBD5E1] dark:hover:bg-[#1E2942]"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-[#E4E7F1] bg-white p-4 shadow-xl dark:border-[#232D48] dark:bg-[#131A2E]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#11182E] dark:text-white">
                  Reminders & Updates
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark read
                  </button>
                )}
              </div>
              <ul className="max-h-56 space-y-2 overflow-y-auto">
                {reminders.map((r) => (
                  <li
                    key={r.id}
                    className={`rounded-lg p-2.5 text-xs ${
                      r.read
                        ? 'bg-[#F7F8FC] text-[#525B75] dark:bg-[#0D1326] dark:text-[#94A3B8]'
                        : 'bg-[#EFF6FF] text-[#1E3A8A] dark:bg-[#1D3566]/40 dark:text-[#DBEAFE]'
                    }`}
                  >
                    <p className="font-medium leading-snug">{r.title}</p>
                    <p className="mt-1 text-[11px] opacity-80">{r.dueLabel}</p>
                  </li>
                ))}
              </ul>
              <form onSubmit={handleAdd} className="mt-3 space-y-2 border-t border-[#E4E7F1] pt-3 dark:border-[#232D48]">
                <input
                  type="text"
                  value={newReminder}
                  onChange={(e) => setNewReminder(e.target.value)}
                  placeholder="Add a study reminder..."
                  className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-2.5 py-1.5 text-xs text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    placeholder="When?"
                    className="flex-1 rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-2.5 py-1.5 text-xs text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={user ? onOpenProfile : onOpenAuth}
          className="inline-flex h-10 items-center rounded-lg border border-[#E4E7F1] bg-white px-3.5 text-sm font-semibold text-[#11182E] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F3F5FB] dark:border-[#232D48] dark:bg-[#151F38] dark:text-white dark:hover:bg-[#1E2942]"
        >
          {user ? user.name.split(' ')[0] : 'Sign In'}
        </button>
      </div>
    </header>
  );
};
