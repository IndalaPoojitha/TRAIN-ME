import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Repeat,
  Zap,
  Compass,
  MessageSquareText,
  NotebookPen,
  User,
  Moon,
  Sun,
  LogOut,
  LogIn,
  X,
} from 'lucide-react';
import { UserProfile, ViewId } from '../types';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'books', label: 'Reference Books', icon: BookOpen },
  { id: 'papers', label: 'Previous Papers', icon: FileText },
  { id: 'repeated', label: 'Repeated Questions', icon: Repeat },
  { id: 'shortcuts', label: 'Shortcuts & Tricks', icon: Zap },
  { id: 'mentor', label: 'Mentor', icon: Compass },
  { id: 'ai', label: 'AI Clarification', icon: MessageSquareText },
  { id: 'notes', label: 'Short Notes', icon: NotebookPen },
  { id: 'profile', label: 'Student Profile', icon: User },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
  darkMode,
  onToggleTheme,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const handleSelect = (view: ViewId) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0F1629]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[#E4E7F1] px-5 dark:border-[#1E2942]">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="text-left focus-visible:outline-2"
        >
          <span className="font-display text-lg font-extrabold tracking-tight text-[#11182E] whitespace-nowrap dark:text-white">
            TRAIN <span className="text-[#2563EB] dark:text-[#60A5FA]">ME</span>
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[#525B75] hover:bg-[#F3F5FB] lg:hidden dark:text-[#94A3B8] dark:hover:bg-[#1E2942]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1D3566]/50 dark:text-[#93C5FD]'
                      : 'text-[#475569] hover:bg-[#F3F5FB] hover:text-[#11182E] dark:text-[#94A3B8] dark:hover:bg-[#1A243D] dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-[#2563EB] dark:text-[#60A5FA]' : 'text-[#64748B] dark:text-[#64748B]'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom controls */}
      <div className="border-t border-[#E4E7F1] p-3 dark:border-[#1E2942]">
        <button
          type="button"
          onClick={onToggleTheme}
          className="mb-1.5 flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F3F5FB] hover:text-[#11182E] dark:text-[#94A3B8] dark:hover:bg-[#1A243D] dark:hover:text-white"
        >
          <span className="flex items-center gap-3 whitespace-nowrap">
            {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </span>
        </button>

        {user ? (
          <div className="mt-2 rounded-lg bg-[#F7F8FC] p-3 dark:bg-[#151F38]">
            <div className="mb-2 min-w-0">
              <p className="truncate text-sm font-semibold text-[#11182E] dark:text-white">{user.name}</p>
              <p className="truncate text-xs text-[#525B75] dark:text-[#94A3B8]">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#D8DEEC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:border-[#2B3754] dark:bg-[#1D2842] dark:text-[#E2E8F0] dark:hover:bg-[#253352]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            <LogIn className="h-4 w-4" />
            Sign In / Register
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E4E7F1] lg:sticky lg:top-0 lg:block lg:h-screen dark:border-[#1E2942]">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B1020]/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] border-r border-[#E4E7F1] shadow-2xl dark:border-[#1E2942]">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
