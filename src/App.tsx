import { useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AuthModal } from './components/AuthModal';
import { PdfViewerModal } from './components/PdfViewerModal';
import { DashboardView } from './views/DashboardView';
import { ReferenceBooksView } from './views/ReferenceBooksView';
import { PreviousPapersView } from './views/PreviousPapersView';
import { RepeatedQuestionsView } from './views/RepeatedQuestionsView';
import { ShortcutsView } from './views/ShortcutsView';
import { MentorView } from './views/MentorView';
import { AiClarificationView } from './views/AiClarificationView';
import { ShortNotesView } from './views/ShortNotesView';
import { ProfileView } from './views/ProfileView';
import {
  DEFAULT_DAILY_GOALS,
  DEFAULT_REMINDERS,
  SAMPLE_BOOKS,
  SAMPLE_NOTES,
  SAMPLE_PAPERS,
  SAMPLE_SHORTCUTS,
} from './data/sampleData';
import {
  AiMessage,
  MentorMessage,
  PracticeAttempt,
  QuestionPaper,
  RecentItem,
  ReferenceBook,
  ShortcutItem,
  UserProfile,
  ViewId,
  WorkspaceState,
} from './types';
import { computeRepeatedQuestions } from './utils/repeatedAnalysis';
import { apiRequest, setAuthToken } from './utils/api';

const THEME_STORAGE_KEY = 'trainme_theme';
const WORKSPACE_STORAGE_KEY = 'trainme_workspace_v1';

const createDefaultWorkspace = (): WorkspaceState => ({
  customBooks: [],
  customPapers: [],
  customShortcuts: [],
  bookmarkedBookIds: [],
  bookPageBookmarks: [],
  bookmarkedNoteIds: [],
  bookmarkedQuestionIds: [],
  favouriteShortcutIds: [],
  dailyGoals: DEFAULT_DAILY_GOALS,
  recentItems: [],
  practiceAttempts: [],
  reminders: DEFAULT_REMINDERS,
  subjectMinutesLogged: {},
  aiMessages: [],
  mentorMessages: [],
});

function loadLocalWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return createDefaultWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const defaults = createDefaultWorkspace();
    return {
      ...defaults,
      ...parsed,
      dailyGoals: Array.isArray(parsed.dailyGoals) && parsed.dailyGoals.length ? parsed.dailyGoals : defaults.dailyGoals,
      reminders: Array.isArray(parsed.reminders) && parsed.reminders.length ? parsed.reminders : defaults.reminders,
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [noteSubjectPrefill, setNoteSubjectPrefill] = useState<string>('All');
  const [aiPrefill, setAiPrefill] = useState<{ text: string; subject: string } | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeReaderBook, setActiveReaderBook] = useState<ReferenceBook | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadLocalWorkspace());
  const syncTimerRef = useRef<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota
    }
  }, [darkMode]);

  // Restore cookie session if available on mount
  useEffect(() => {
    let active = true;
    apiRequest<{ user: UserProfile }>('/api/auth/me')
      .then(async (res) => {
        if (!active) return;
        setUser(res.user);
        try {
          const ws = await apiRequest<{ data: Partial<WorkspaceState> | null }>('/api/workspace');
          if (active && ws.data) {
            const defaults = createDefaultWorkspace();
            setWorkspace({
              ...defaults,
              ...ws.data,
              dailyGoals:
                Array.isArray(ws.data.dailyGoals) && ws.data.dailyGoals.length
                  ? ws.data.dailyGoals
                  : defaults.dailyGoals,
              reminders:
                Array.isArray(ws.data.reminders) && ws.data.reminders.length
                  ? ws.data.reminders
                  : defaults.reminders,
            });
          }
        } catch {
          // ignore if workspace not saved yet
        }
      })
      .catch(() => {
        // Guest mode is completely valid
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist workspace locally (without auth tokens or oversized image previews) & debounce server sync if signed in
  useEffect(() => {
    const compactAiMessages = workspace.aiMessages.map((m) => ({
      ...m,
      attachmentPreviewUrl: undefined,
    }));
    const persistPayload: WorkspaceState = {
      ...workspace,
      aiMessages: compactAiMessages,
    };

    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(persistPayload));
    } catch {
      // ignore local storage quota
    }

    if (user) {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = window.setTimeout(() => {
        apiRequest('/api/workspace', {
          method: 'PUT',
          body: JSON.stringify({ data: persistPayload }),
        }).catch(() => {
          // keep local state intact if offline
        });
      }, 1000);
    }

    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [workspace, user]);

  // Derived data collections
  const allBooks = useMemo(
    () => [...workspace.customBooks, ...SAMPLE_BOOKS],
    [workspace.customBooks]
  );
  const allPapers = useMemo(
    () => [...workspace.customPapers, ...SAMPLE_PAPERS],
    [workspace.customPapers]
  );
  const allShortcuts = useMemo(
    () => [...workspace.customShortcuts, ...SAMPLE_SHORTCUTS],
    [workspace.customShortcuts]
  );
  const repeatedClusters = useMemo(
    () => computeRepeatedQuestions(allPapers),
    [allPapers]
  );

  const pushRecent = (item: Omit<RecentItem, 'accessedAt'>) => {
    setWorkspace((prev) => {
      const next: RecentItem = { ...item, accessedAt: new Date().toISOString() };
      const filtered = prev.recentItems.filter((r) => !(r.id === item.id && r.type === item.type));
      return { ...prev, recentItems: [next, ...filtered].slice(0, 12) };
    });
  };

  const handleNavigate = (view: ViewId, subjectFilter?: string) => {
    if (view === 'notes' && subjectFilter) {
      setNoteSubjectPrefill(subjectFilter);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleId = (
    key: 'bookmarkedBookIds' | 'bookmarkedNoteIds' | 'bookmarkedQuestionIds' | 'favouriteShortcutIds',
    id: string
  ) => {
    setWorkspace((prev) => {
      const current = prev[key];
      const next = current.includes(id) ? current.filter((x) => x !== id) : [id, ...current];
      return { ...prev, [key]: next };
    });
  };

  const handleTogglePageBookmark = (bookId: string, pageNumber: number, note: string) => {
    setWorkspace((prev) => {
      const exists = prev.bookPageBookmarks.some(
        (b) => b.bookId === bookId && b.pageNumber === pageNumber
      );
      return {
        ...prev,
        bookPageBookmarks: exists
          ? prev.bookPageBookmarks.filter((b) => !(b.bookId === bookId && b.pageNumber === pageNumber))
          : [
              { bookId, pageNumber, note, savedAt: new Date().toISOString() },
              ...prev.bookPageBookmarks,
            ],
      };
    });
  };

  const handleAuthenticated = async (authedUser: UserProfile) => {
    setUser(authedUser);
    try {
      const ws = await apiRequest<{ data: Partial<WorkspaceState> | null }>('/api/workspace');
      if (ws.data) {
        const defaults = createDefaultWorkspace();
        setWorkspace({
          ...defaults,
          ...ws.data,
          dailyGoals:
            Array.isArray(ws.data.dailyGoals) && ws.data.dailyGoals.length
              ? ws.data.dailyGoals
              : defaults.dailyGoals,
          reminders:
            Array.isArray(ws.data.reminders) && ws.data.reminders.length
              ? ws.data.reminders
              : defaults.reminders,
        });
      }
    } catch {
      // first sign-in keeps current local workspace and syncs it
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // proceed with client logout
    }
    setAuthToken(null);
    setUser(null);
  };

  const openAiWithPrompt = (text: string, subject: string) => {
    setAiPrefill({ text, subject });
    handleNavigate('ai');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F8FC] text-[#11182E] dark:bg-[#0B1020] dark:text-[#F1F5F9]">
      <Sidebar
        activeView={activeView}
        onSelectView={(v) => handleNavigate(v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeView={activeView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          reminders={workspace.reminders}
          onMarkAllRead={() =>
            setWorkspace((prev) => ({
              ...prev,
              reminders: prev.reminders.map((r) => ({ ...r, read: true })),
            }))
          }
          onAddReminder={(title, dueLabel) =>
            setWorkspace((prev) => ({
              ...prev,
              reminders: [
                { id: `rem-${Date.now()}`, title, dueLabel, read: false, kind: 'reminder' },
                ...prev.reminders,
              ],
            }))
          }
          user={user}
          onOpenProfile={() => handleNavigate('profile')}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6 lg:p-8">
          {activeView === 'dashboard' && (
            <DashboardView
              user={user}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onNavigate={handleNavigate}
              dailyGoals={workspace.dailyGoals}
              onToggleGoal={(id) =>
                setWorkspace((prev) => ({
                  ...prev,
                  dailyGoals: prev.dailyGoals.map((g) =>
                    g.id === id ? { ...g, completed: !g.completed } : g
                  ),
                }))
              }
              onAddGoal={(label, targetMinutes) =>
                setWorkspace((prev) => ({
                  ...prev,
                  dailyGoals: [
                    ...prev.dailyGoals,
                    { id: `goal-${Date.now()}`, label, targetMinutes, completed: false },
                  ],
                }))
              }
              recentItems={workspace.recentItems}
              subjectMinutesLogged={workspace.subjectMinutesLogged}
              onLogStudyMinutes={(subject, minutes) =>
                setWorkspace((prev) => ({
                  ...prev,
                  subjectMinutesLogged: {
                    ...prev.subjectMinutesLogged,
                    [subject]: (prev.subjectMinutesLogged[subject] || 0) + minutes,
                  },
                }))
              }
              practiceAttempts={workspace.practiceAttempts}
              booksCount={allBooks.length}
              papersCount={allPapers.length}
              repeatedCount={repeatedClusters.length}
              notesCount={SAMPLE_NOTES.length}
              shortcutsCount={allShortcuts.length}
            />
          )}

          {activeView === 'books' && (
            <ReferenceBooksView
              books={allBooks}
              searchQuery={searchQuery}
              bookmarkedBookIds={workspace.bookmarkedBookIds}
              bookPageBookmarks={workspace.bookPageBookmarks}
              onToggleBookmark={(id) => toggleId('bookmarkedBookIds', id)}
              onAddBook={(book) => {
                setWorkspace((prev) => ({ ...prev, customBooks: [book, ...prev.customBooks] }));
                pushRecent({ id: book.id, title: book.title, type: 'Book', subject: book.subject, view: 'books' });
              }}
              onDeleteCustomBook={(bookId) =>
                setWorkspace((prev) => ({
                  ...prev,
                  customBooks: prev.customBooks.filter((b) => b.id !== bookId),
                  bookmarkedBookIds: prev.bookmarkedBookIds.filter((id) => id !== bookId),
                }))
              }
              onOpenReader={(book) => {
                setActiveReaderBook(book);
                pushRecent({ id: book.id, title: book.title, type: 'Book', subject: book.subject, view: 'books' });
              }}
            />
          )}

          {activeView === 'papers' && (
            <PreviousPapersView
              papers={allPapers}
              searchQuery={searchQuery}
              onAddPaper={(paper: QuestionPaper) => {
                setWorkspace((prev) => ({ ...prev, customPapers: [paper, ...prev.customPapers] }));
                pushRecent({ id: paper.id, title: paper.title, type: 'Paper', subject: paper.subject, view: 'papers' });
              }}
              onDeleteCustomPaper={(paperId) =>
                setWorkspace((prev) => ({
                  ...prev,
                  customPapers: prev.customPapers.filter((p) => p.id !== paperId),
                }))
              }
              onCompletePractice={(attempt: PracticeAttempt) => {
                setWorkspace((prev) => ({
                  ...prev,
                  practiceAttempts: [attempt, ...prev.practiceAttempts],
                  subjectMinutesLogged: {
                    ...prev.subjectMinutesLogged,
                    [attempt.subject]: (prev.subjectMinutesLogged[attempt.subject] || 0) + 15,
                  },
                }));
                pushRecent({
                  id: attempt.paperId,
                  title: attempt.paperTitle,
                  type: 'Paper',
                  subject: attempt.subject,
                  view: 'papers',
                });
              }}
              onOpenPaperInAi={openAiWithPrompt}
            />
          )}

          {activeView === 'repeated' && (
            <RepeatedQuestionsView
              clusters={repeatedClusters}
              totalPapersCount={allPapers.length}
              searchQuery={searchQuery}
              bookmarkedQuestionIds={workspace.bookmarkedQuestionIds}
              onToggleBookmark={(id) => toggleId('bookmarkedQuestionIds', id)}
              onGoAddPaper={() => handleNavigate('papers')}
              onAskAi={openAiWithPrompt}
            />
          )}

          {activeView === 'shortcuts' && (
            <ShortcutsView
              shortcuts={allShortcuts}
              searchQuery={searchQuery}
              favouriteShortcutIds={workspace.favouriteShortcutIds}
              onToggleFavourite={(id) => toggleId('favouriteShortcutIds', id)}
              onAddShortcut={(item: ShortcutItem) =>
                setWorkspace((prev) => ({ ...prev, customShortcuts: [item, ...prev.customShortcuts] }))
              }
              onDeleteCustomShortcut={(id) =>
                setWorkspace((prev) => ({
                  ...prev,
                  customShortcuts: prev.customShortcuts.filter((s) => s.id !== id),
                  favouriteShortcutIds: prev.favouriteShortcutIds.filter((f) => f !== id),
                }))
              }
            />
          )}

          {activeView === 'mentor' && (
            <MentorView
              user={user}
              messages={workspace.mentorMessages}
              onAppendMessages={(msgs: MentorMessage[]) =>
                setWorkspace((prev) => ({
                  ...prev,
                  mentorMessages: [...prev.mentorMessages, ...msgs],
                }))
              }
              onClearMessages={() =>
                setWorkspace((prev) => ({ ...prev, mentorMessages: [] }))
              }
              practiceAttempts={workspace.practiceAttempts}
              subjectMinutesLogged={workspace.subjectMinutesLogged}
            />
          )}

          {activeView === 'ai' && (
            <AiClarificationView
              messages={workspace.aiMessages}
              onAppendMessages={(msgs: AiMessage[]) => {
                setWorkspace((prev) => ({
                  ...prev,
                  aiMessages: [...prev.aiMessages, ...msgs],
                }));
                const firstUser = msgs.find((m) => m.role === 'user');
                if (firstUser) {
                  pushRecent({
                    id: firstUser.id,
                    title: firstUser.text.slice(0, 60),
                    type: 'AI Doubt',
                    subject: firstUser.subject || 'General',
                    view: 'ai',
                  });
                }
              }}
              onClearMessages={() =>
                setWorkspace((prev) => ({ ...prev, aiMessages: [] }))
              }
              prefillPrompt={aiPrefill}
              onConsumePrefill={() => setAiPrefill(null)}
              defaultLevel={user?.learningLevel || 'beginner'}
            />
          )}

          {activeView === 'notes' && (
            <ShortNotesView
              notes={SAMPLE_NOTES}
              searchQuery={searchQuery}
              initialSubject={noteSubjectPrefill}
              bookmarkedNoteIds={workspace.bookmarkedNoteIds}
              onToggleBookmark={(id) => {
                toggleId('bookmarkedNoteIds', id);
                const note = SAMPLE_NOTES.find((n) => n.id === id);
                if (note) {
                  pushRecent({ id: note.id, title: note.topic, type: 'Note', subject: note.subject, view: 'notes' });
                }
              }}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              user={user}
              onUpdateUser={setUser}
              onOpenAuth={() => setAuthModalOpen(true)}
              onLogout={handleLogout}
              onNavigate={handleNavigate}
              books={allBooks}
              notes={SAMPLE_NOTES}
              repeatedClusters={repeatedClusters}
              shortcuts={allShortcuts}
              bookmarkedBookIds={workspace.bookmarkedBookIds}
              bookPageBookmarks={workspace.bookPageBookmarks}
              bookmarkedNoteIds={workspace.bookmarkedNoteIds}
              bookmarkedQuestionIds={workspace.bookmarkedQuestionIds}
              favouriteShortcutIds={workspace.favouriteShortcutIds}
              subjectMinutesLogged={workspace.subjectMinutesLogged}
              practiceAttempts={workspace.practiceAttempts}
            />
          )}
        </main>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <PdfViewerModal
        book={activeReaderBook}
        pageBookmarks={workspace.bookPageBookmarks}
        onClose={() => setActiveReaderBook(null)}
        onTogglePageBookmark={handleTogglePageBookmark}
      />
    </div>
  );
}
