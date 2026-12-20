import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Repeat,
  Zap,
  Compass,
  MessageSquareText,
  NotebookPen,
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Clock,
} from 'lucide-react';
import {
  ALL_SUBJECTS,
  HERO_BANNER_IMAGE,
  SUBJECT_DESCRIPTIONS,
} from '../data/sampleData';
import {
  DailyGoal,
  PracticeAttempt,
  RecentItem,
  UserProfile,
  ViewId,
} from '../types';

interface DashboardViewProps {
  user: UserProfile | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (view: ViewId, subjectFilter?: string) => void;
  dailyGoals: DailyGoal[];
  onToggleGoal: (id: string) => void;
  onAddGoal: (label: string, targetMinutes: number) => void;
  recentItems: RecentItem[];
  subjectMinutesLogged: Record<string, number>;
  onLogStudyMinutes: (subject: string, minutes: number) => void;
  practiceAttempts: PracticeAttempt[];
  booksCount: number;
  papersCount: number;
  repeatedCount: number;
  notesCount: number;
  shortcutsCount: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  searchQuery,
  onSearchChange,
  onNavigate,
  dailyGoals,
  onToggleGoal,
  onAddGoal,
  recentItems,
  subjectMinutesLogged,
  onLogStudyMinutes,
  practiceAttempts,
  booksCount,
  papersCount,
  repeatedCount,
  notesCount,
  shortcutsCount,
}) => {
  const [newGoalText, setNewGoalText] = useState('');
  const [newGoalMins, setNewGoalMins] = useState(25);

  const completedGoals = dailyGoals.filter((g) => g.completed).length;
  const totalGoalCount = dailyGoals.length || 1;
  const goalPct = Math.round((completedGoals / totalGoalCount) * 100);

  const totalLoggedMinutes = Object.values(subjectMinutesLogged).reduce((a, b) => a + b, 0);
  const dailyTargetMinutes = user?.dailyGoalMinutes || 120;
  const dailyPct = Math.min(100, Math.round((totalLoggedMinutes / dailyTargetMinutes) * 100));

  const focusSubjects = user?.selectedSubjects?.length ? user.selectedSubjects : ALL_SUBJECTS;

  const avgPracticeScore =
    practiceAttempts.length > 0
      ? Math.round(
          (practiceAttempts.reduce((acc, p) => acc + p.score / Math.max(1, p.total), 0) /
            practiceAttempts.length) *
            100
        )
      : null;

  const quickActions: Array<{
    title: string;
    subtitle: string;
    view: ViewId;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }> = [
    {
      title: 'Reference Books',
      subtitle: `${booksCount} available`,
      view: 'books',
      icon: BookOpen,
      accent: 'text-[#2563EB] bg-[#EFF6FF] dark:bg-[#1D3566]/50 dark:text-[#93C5FD]',
    },
    {
      title: 'Previous Papers',
      subtitle: `${papersCount} papers`,
      view: 'papers',
      icon: FileText,
      accent: 'text-[#7C3AED] bg-[#F3F0FF] dark:bg-[#3B2173]/50 dark:text-[#DDD6FE]',
    },
    {
      title: 'Repeated Questions',
      subtitle: `${repeatedCount} detected`,
      view: 'repeated',
      icon: Repeat,
      accent: 'text-[#2563EB] bg-[#EFF6FF] dark:bg-[#1D3566]/50 dark:text-[#93C5FD]',
    },
    {
      title: 'Shortcuts & Tricks',
      subtitle: `${shortcutsCount} methods`,
      view: 'shortcuts',
      icon: Zap,
      accent: 'text-[#7C3AED] bg-[#F3F0FF] dark:bg-[#3B2173]/50 dark:text-[#DDD6FE]',
    },
    {
      title: 'Mentor Guidance',
      subtitle: 'Study plans & review',
      view: 'mentor',
      icon: Compass,
      accent: 'text-[#2563EB] bg-[#EFF6FF] dark:bg-[#1D3566]/50 dark:text-[#93C5FD]',
    },
    {
      title: 'AI Clarification',
      subtitle: 'English & Telugu',
      view: 'ai',
      icon: MessageSquareText,
      accent: 'text-[#7C3AED] bg-[#F3F0FF] dark:bg-[#3B2173]/50 dark:text-[#DDD6FE]',
    },
    {
      title: 'Short Notes',
      subtitle: `${notesCount} revision packs`,
      view: 'notes',
      icon: NotebookPen,
      accent: 'text-[#2563EB] bg-[#EFF6FF] dark:bg-[#1D3566]/50 dark:text-[#93C5FD]',
    },
  ];

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    onAddGoal(newGoalText.trim(), newGoalMins);
    setNewGoalText('');
  };

  const filteredSubjects = focusSubjects.filter(
    (s) =>
      !searchQuery.trim() ||
      s.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (SUBJECT_DESCRIPTIONS[s] || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Hero Welcome Split */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E7F1] bg-white dark:border-[#1E2942] dark:bg-[#131A2E]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#7C3AED] dark:text-[#C4B5FD]">
              Learn Smart. Practice Better. Achieve More.
            </p>
            <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-[#11182E] sm:text-3xl dark:text-white">
              Welcome back{user ? `, ${user.name.split(' ')[0]}` : ' to TRAIN ME'}
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#525B75] sm:text-[15px] dark:text-[#94A3B8]">
              {user
                ? `Preparing for ${user.targetExam} (${user.learningLevel} level). Sample guides and multi-year papers are ready — upload your own PDFs anytime.`
                : 'Your structured workspace for reference books, previous papers, genuinely calculated repeated questions, shortcuts, mentorship, and bilingual AI doubt clarification.'}
            </p>

            {/* Mobile-friendly search */}
            <div className="mt-5 md:hidden">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search subjects, topics, materials..."
                  className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] py-2.5 pl-9 pr-3 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#1D4ED8]"
              >
                Ask AI Doubt Tutor
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('papers')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D8DEEC] bg-white px-4 py-2.5 text-sm font-semibold text-[#1E293B] whitespace-nowrap transition-colors hover:bg-[#F7F8FC] dark:border-[#2B3754] dark:bg-[#1B243D] dark:text-white dark:hover:bg-[#243052]"
              >
                Practice Previous Paper
              </button>
            </div>
          </div>

          <div className="relative min-h-48 overflow-hidden bg-[#EFF6FF] lg:col-span-5 lg:min-h-full dark:bg-[#151F38]">
            <img
              src={HERO_BANNER_IMAGE}
              alt="Organized blue and white study desk with notebooks and textbooks"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Study Progress Summary Row */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Daily Study Target</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {totalLoggedMinutes}
            <span className="text-sm font-normal text-[#64748B]"> / {dailyTargetMinutes} min</span>
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F9] dark:bg-[#1E2942]">
            <div
              className="h-full rounded-full bg-[#2563EB] transition-all"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Daily Goals Done</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {completedGoals}
            <span className="text-sm font-normal text-[#64748B]"> / {dailyGoals.length}</span>
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F3F0FF] dark:bg-[#2A1D4C]">
            <div
              className="h-full rounded-full bg-[#7C3AED] transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Papers Practiced</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {practiceAttempts.length}
          </p>
          <p className="mt-2 text-xs text-[#525B75] dark:text-[#94A3B8]">
            {avgPracticeScore !== null ? `Average accuracy: ${avgPracticeScore}%` : 'No attempts recorded yet'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">Repeated Questions Found</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#11182E] tabular-nums dark:text-white">
            {repeatedCount}
          </p>
          <p className="mt-2 text-xs text-[#525B75] dark:text-[#94A3B8]">
            Computed from {papersCount} available papers
          </p>
        </div>
      </section>

      {/* Quick Access */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#11182E] dark:text-white">
            Quick Access
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className="group flex items-center gap-3.5 rounded-xl border border-[#E4E7F1] bg-white p-4 text-left transition-colors hover:border-[#2563EB]/50 dark:border-[#1E2942] dark:bg-[#131A2E] dark:hover:border-[#60A5FA]/50"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#11182E] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-[#60A5FA]">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-[#525B75] dark:text-[#94A3B8]">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Subject-wise Learning + Daily Goals & Recent */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Subject-wise learning */}
        <section className="xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#11182E] dark:text-white">
              Subject-wise Learning
            </h3>
            <span className="text-xs text-[#525B75] dark:text-[#94A3B8]">
              Log study time to track progress
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredSubjects.map((subject) => {
              const logged = subjectMinutesLogged[subject] || 0;
              const pct = Math.min(100, Math.round((logged / 180) * 100));
              return (
                <div
                  key={subject}
                  className="flex flex-col rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-[15px] font-semibold text-[#11182E] dark:text-white">
                      {subject}
                    </h4>
                    <span className="shrink-0 font-mono text-xs text-[#525B75] tabular-nums dark:text-[#94A3B8]">
                      {logged}m
                    </span>
                  </div>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#525B75] dark:text-[#94A3B8]">
                    {SUBJECT_DESCRIPTIONS[subject] || 'Structured study materials, shortcuts, and exam papers.'}
                  </p>
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F9] dark:bg-[#1E2942]">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('notes', subject)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                    >
                      Open Notes
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogStudyMinutes(subject, 15)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E7F1] px-2.5 py-1 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F3F5FB] dark:border-[#232D48] dark:text-[#CBD5E1] dark:hover:bg-[#1E2942]"
                    >
                      <Clock className="h-3 w-3" /> +15 min
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily Goals + Recent */}
        <div className="space-y-6 xl:col-span-5">
          {/* Daily Goals */}
          <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
                Daily Learning Goals
              </h3>
              <span className="font-mono text-xs font-medium text-[#7C3AED] tabular-nums dark:text-[#C4B5FD]">
                {goalPct}% complete
              </span>
            </div>
            <ul className="space-y-2.5">
              {dailyGoals.map((goal) => (
                <li key={goal.id}>
                  <button
                    type="button"
                    onClick={() => onToggleGoal(goal.id)}
                    className="flex w-full items-start gap-3 rounded-lg p-2 text-left transition-colors hover:bg-[#F7F8FC] dark:hover:bg-[#1A243D]"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm ${
                          goal.completed
                            ? 'text-[#64748B] line-through dark:text-[#64748B]'
                            : 'text-[#1E293B] dark:text-[#E2E8F0]'
                        }`}
                      >
                        {goal.label}
                      </p>
                      <p className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        Target: {goal.targetMinutes} mins
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            <form onSubmit={handleGoalSubmit} className="mt-4 flex gap-2 border-t border-[#E4E7F1] pt-3.5 dark:border-[#1E2942]">
              <input
                type="text"
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                placeholder="Add a custom goal..."
                className="min-w-0 flex-1 rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
              <input
                type="number"
                min={5}
                max={240}
                value={newGoalMins}
                onChange={(e) => setNewGoalMins(Number(e.target.value) || 20)}
                aria-label="Goal minutes"
                className="w-16 rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-2 py-1.5 font-mono text-xs text-[#11182E] tabular-nums focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>
          </section>

          {/* Recently Accessed */}
          <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
            <h3 className="mb-3 font-display text-base font-bold text-[#11182E] dark:text-white">
              Recently Accessed
            </h3>
            {recentItems.length === 0 ? (
              <p className="text-sm text-[#525B75] dark:text-[#94A3B8]">
                Materials you read, practice, or bookmark will appear here for quick return.
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E7F1] dark:divide-[#1E2942]">
                {recentItems.slice(0, 5).map((item) => (
                  <li key={`${item.id}-${item.accessedAt}`}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.view, item.subject)}
                      className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#11182E] dark:text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
                          {item.type} · {item.subject}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
