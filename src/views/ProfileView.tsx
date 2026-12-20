import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, Save, Check } from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import {
  BookBookmark,
  LearningLevel,
  PracticeAttempt,
  ReferenceBook,
  RepeatedQuestionCluster,
  ShortNote,
  ShortcutItem,
  UserProfile,
  ViewId,
} from '../types';
import { apiRequest } from '../utils/api';

interface ProfileViewProps {
  user: UserProfile | null;
  onUpdateUser: (user: UserProfile) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNavigate: (view: ViewId) => void;
  books: ReferenceBook[];
  notes: ShortNote[];
  repeatedClusters: RepeatedQuestionCluster[];
  shortcuts: ShortcutItem[];
  bookmarkedBookIds: string[];
  bookPageBookmarks: BookBookmark[];
  bookmarkedNoteIds: string[];
  bookmarkedQuestionIds: string[];
  favouriteShortcutIds: string[];
  subjectMinutesLogged: Record<string, number>;
  practiceAttempts: PracticeAttempt[];
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateUser,
  onOpenAuth,
  onLogout,
  onNavigate,
  books,
  notes,
  repeatedClusters,
  shortcuts,
  bookmarkedBookIds,
  bookPageBookmarks,
  bookmarkedNoteIds,
  bookmarkedQuestionIds,
  favouriteShortcutIds,
  subjectMinutesLogged,
  practiceAttempts,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [qualification, setQualification] = useState(user?.qualification || '');
  const [targetExam, setTargetExam] = useState(user?.targetExam || '');
  const [learningLevel, setLearningLevel] = useState<LearningLevel>(user?.learningLevel || 'beginner');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user?.dailyGoalMinutes || 120);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(user?.selectedSubjects || []);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setQualification(user.qualification);
      setTargetExam(user.targetExam);
      setLearningLevel(user.learningLevel);
      setDailyGoalMinutes(user.dailyGoalMinutes);
      setSelectedSubjects(user.selectedSubjects);
    }
  }, [user]);

  const savedBooks = books.filter((b) => bookmarkedBookIds.includes(b.id));
  const savedNotes = notes.filter((n) => bookmarkedNoteIds.includes(n.id));
  const savedQuestions = repeatedClusters.filter((q) => bookmarkedQuestionIds.includes(q.id));
  const favShortcuts = shortcuts.filter((s) => favouriteShortcutIds.includes(s.id));
  const totalMinutes = Object.values(subjectMinutesLogged).reduce((a, b) => a + b, 0);

  const toggleSubject = (sub: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSaving(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          qualification,
          targetExam,
          learningLevel,
          dailyGoalMinutes,
          selectedSubjects,
        }),
      });
      onUpdateUser(res.user);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
            Student Profile
          </h2>
          <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
            Manage your academic details, target examinations, selected subjects, and saved study library.
          </p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D8DEEC] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-white"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <LogIn className="h-4 w-4" /> Sign In / Create Account
          </button>
        )}
      </div>

      {/* Account form OR Guest prompt */}
      {user ? (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-[#E4E7F1] bg-white p-6 dark:border-[#1E2942] dark:bg-[#131A2E]"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#11182E] dark:text-white">
              Account & Examination Details
            </h3>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
            )}
          </div>
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Email</label>
              <input value={user.email} disabled className="w-full rounded-lg border border-[#E4E7F1] bg-[#EEF2F9] px-3.5 py-2 text-sm text-[#64748B] dark:border-[#1E2942] dark:bg-[#0B1020] dark:text-[#64748B]" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Educational Qualification</label>
              <input value={qualification} onChange={(e) => setQualification(e.target.value)} className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Examination Preparation Target</label>
              <input value={targetExam} onChange={(e) => setTargetExam(e.target.value)} className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Learning Level</label>
              <select value={learningLevel} onChange={(e) => setLearningLevel(e.target.value as LearningLevel)} className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Daily Study Target (minutes)</label>
              <input type="number" min={15} max={720} value={dailyGoalMinutes} onChange={(e) => setDailyGoalMinutes(Number(e.target.value) || 60)} className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3.5 py-2 font-mono text-sm text-[#11182E] tabular-nums dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            </div>
          </div>

          <div className="mt-4">
            <span className="mb-2 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Selected Subjects</span>
            <div className="flex flex-wrap gap-2">
              {ALL_SUBJECTS.map((sub) => {
                const active = selectedSubjects.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubject(sub)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#60A5FA] dark:bg-[#1D3566]/50 dark:text-[#DBEAFE]'
                        : 'border-[#E4E7F1] bg-white text-[#525B75] dark:border-[#232D48] dark:bg-[#0D1326] dark:text-[#94A3B8]'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-[#C7D2FE] bg-white p-6 dark:border-[#312E81] dark:bg-[#131A2E]">
          <h3 className="font-display text-lg font-bold text-[#11182E] dark:text-white">
            You are browsing as a Guest
          </h3>
          <p className="mt-1.5 text-sm text-[#525B75] dark:text-[#94A3B8]">
            Create a free student account or sign in to personalize your target exam, sync your saved bookmarks and uploaded materials to the server, and access your profile anytime. Your bookmarks and progress below are currently stored locally in this browser.
          </p>
        </div>
      )}

      {/* Progress summary */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E7F1] bg-white p-4 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">Study Time Logged</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {totalMinutes}m
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E7F1] bg-white p-4 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">Practice Attempts</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {practiceAttempts.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E7F1] bg-white p-4 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">Saved Books & Pages</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {savedBooks.length} / {bookPageBookmarks.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E7F1] bg-white p-4 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">Saved Notes & Questions</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {savedNotes.length + savedQuestions.length}
          </p>
        </div>
      </section>

      {/* Saved library */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
              Saved Books ({savedBooks.length})
            </h3>
            <button onClick={() => onNavigate('books')} className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]">
              View Books
            </button>
          </div>
          {savedBooks.length === 0 ? (
            <p className="text-xs text-[#64748B]">Bookmark reference books to keep them here.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {savedBooks.map((b) => (
                <li key={b.id} className="truncate text-[#334155] dark:text-[#CBD5E1]">
                  {b.title}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
              Saved Short Notes ({savedNotes.length})
            </h3>
            <button onClick={() => onNavigate('notes')} className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]">
              View Notes
            </button>
          </div>
          {savedNotes.length === 0 ? (
            <p className="text-xs text-[#64748B]">Save chapter notes for fast pre-exam revision.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {savedNotes.map((n) => (
                <li key={n.id} className="truncate text-[#334155] dark:text-[#CBD5E1]">
                  {n.topic} · <span className="text-xs text-[#64748B]">{n.subject}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
              Saved Repeated Questions ({savedQuestions.length})
            </h3>
            <button onClick={() => onNavigate('repeated')} className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]">
              View Repeated
            </button>
          </div>
          {savedQuestions.length === 0 ? (
            <p className="text-xs text-[#64748B]">Bookmark frequently repeated questions to drill later.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {savedQuestions.map((q) => (
                <li key={q.id} className="line-clamp-2 text-[#334155] dark:text-[#CBD5E1]">
                  {q.representativeQuestion}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
              Favourite Shortcuts ({favShortcuts.length})
            </h3>
            <button onClick={() => onNavigate('shortcuts')} className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]">
              View Shortcuts
            </button>
          </div>
          {favShortcuts.length === 0 ? (
            <p className="text-xs text-[#64748B]">Heart your favourite tricks for quick exam recall.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {favShortcuts.map((s) => (
                <li key={s.id} className="truncate text-[#334155] dark:text-[#CBD5E1]">
                  {s.title}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
