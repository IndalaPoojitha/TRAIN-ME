import React, { useState } from 'react';
import { Send, Loader2, Trash2 } from 'lucide-react';
import { ALL_SUBJECTS, MENTOR_COVER_IMAGE } from '../data/sampleData';
import {
  LearningLevel,
  MentorMessage,
  PracticeAttempt,
  UserProfile,
} from '../types';
import { apiRequest } from '../utils/api';
import { MarkdownView } from '../components/MarkdownView';

interface MentorViewProps {
  user: UserProfile | null;
  messages: MentorMessage[];
  onAppendMessages: (msgs: MentorMessage[]) => void;
  onClearMessages: () => void;
  practiceAttempts: PracticeAttempt[];
  subjectMinutesLogged: Record<string, number>;
}

const EXAM_TIPS = [
  'Practice high-frequency repeated questions under timed conditions before exploring rare topics.',
  'Use active recall (Quick Revision Mode) at the end of each day instead of passive rereading.',
  'Maintain a single formula & shortcut sheet and review it for 15 minutes every morning.',
  'Attempt easier high-confidence sections first on exam day to protect time and accuracy.',
];

export const MentorView: React.FC<MentorViewProps> = ({
  user,
  messages,
  onAppendMessages,
  onClearMessages,
  practiceAttempts,
  subjectMinutesLogged,
}) => {
  const [subject, setSubject] = useState(user?.selectedSubjects?.[0] || 'Overall Preparation');
  const [topicType, setTopicType] = useState<'study-plan' | 'guidance' | 'review' | 'tips'>('study-plan');
  const [level, setLevel] = useState<LearningLevel>(user?.learningLevel || 'beginner');
  const [language, setLanguage] = useState<'english' | 'telugu'>('english');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalMinutes = Object.values(subjectMinutesLogged).reduce((a, b) => a + b, 0);
  const avgPct =
    practiceAttempts.length > 0
      ? Math.round(
          (practiceAttempts.reduce((acc, p) => acc + p.score / Math.max(1, p.total), 0) /
            practiceAttempts.length) *
            100
        )
      : null;

  const progressSummary = [
    `Logged study time: ${totalMinutes} minutes across ${Object.keys(subjectMinutesLogged).length} subjects.`,
    `Subject breakdown: ${
      Object.entries(subjectMinutesLogged)
        .map(([k, v]) => `${k}: ${v}m`)
        .join(', ') || 'None logged yet'
    }.`,
    `Practice attempts: ${practiceAttempts.length}${avgPct !== null ? ` (avg accuracy ${avgPct}%)` : ''}.`,
  ].join(' ');

  const askMentor = async (customText?: string, customType?: typeof topicType) => {
    const text = (customText ?? prompt).trim();
    if (!text) return;
    setError(null);
    const chosenType = customType ?? topicType;

    const userMsg: MentorMessage = {
      id: `m-u-${Date.now()}`,
      role: 'user',
      text,
      subject,
      topicType: chosenType,
      createdAt: new Date().toISOString(),
    };
    onAppendMessages([userMsg]);
    if (!customText) setPrompt('');
    setLoading(true);

    try {
      const res = await apiRequest<{ reply: string }>('/api/ai/mentor', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          subject,
          topicType: chosenType,
          targetExam: user?.targetExam || 'Competitive & Academic Exams',
          learningLevel: level,
          progressSummary,
          language,
        }),
      });
      onAppendMessages([
        {
          id: `m-a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          subject,
          topicType: chosenType,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach mentor service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E7F1] bg-white dark:border-[#1E2942] dark:bg-[#131A2E]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-7 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
              Personal Academic Mentor
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#525B75] dark:text-[#94A3B8]">
              Receive subject-wise study plans, exam preparation strategies, and honest performance reviews tailored to your{' '}
              <span className="font-semibold text-[#11182E] dark:text-white">{level}</span> learning level
              {user?.targetExam ? ` for ${user.targetExam}` : ''}.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  askMentor(
                    `Create a realistic 7-day study plan for ${subject} suited to a ${level}-level student preparing for ${user?.targetExam || 'competitive exams'}.`,
                    'study-plan'
                  )
                }
                disabled={loading}
                className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                7-Day Study Plan
              </button>
              <button
                type="button"
                onClick={() =>
                  askMentor(
                    'Review my current recorded study progress and practice accuracy honestly. Give me 3 focused next steps.',
                    'review'
                  )
                }
                disabled={loading}
                className="rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#1B243D] dark:text-white"
              >
                Performance Review
              </button>
              <button
                type="button"
                onClick={() =>
                  askMentor(
                    `Share the best exam-day time management strategy and common traps to avoid in ${subject}.`,
                    'tips'
                  )
                }
                disabled={loading}
                className="rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#1B243D] dark:text-white"
              >
                Exam Strategy Tips
              </button>
            </div>
          </div>
          <div className="relative min-h-44 lg:col-span-5 lg:min-h-full">
            <img
              src={MENTOR_COVER_IMAGE}
              alt="Peaceful university library study table with planners"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Mentor Chat */}
        <section className="flex flex-col rounded-xl border border-[#E4E7F1] bg-white xl:col-span-8 dark:border-[#1E2942] dark:bg-[#131A2E]">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2.5 border-b border-[#E4E7F1] p-4 dark:border-[#1E2942]">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            >
              <option value="Overall Preparation">Overall Preparation</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as LearningLevel)}
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            >
              <option value="beginner">Level: Beginner</option>
              <option value="intermediate">Level: Intermediate</option>
              <option value="advanced">Level: Advanced</option>
            </select>
            <select
              value={topicType}
              onChange={(e) => setTopicType(e.target.value as typeof topicType)}
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            >
              <option value="study-plan">Study Plan</option>
              <option value="guidance">Academic Guidance</option>
              <option value="review">Progress Review</option>
              <option value="tips">Exam Tips</option>
            </select>
            <div className="ml-auto flex items-center gap-1 rounded-lg bg-[#F3F5FB] p-0.5 dark:bg-[#0D1326]">
              <button
                type="button"
                onClick={() => setLanguage('english')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  language === 'english' ? 'bg-white text-[#11182E] shadow-xs dark:bg-[#1D2842] dark:text-white' : 'text-[#64748B]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('telugu')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  language === 'telugu' ? 'bg-white text-[#11182E] shadow-xs dark:bg-[#1D2842] dark:text-white' : 'text-[#64748B]'
                }`}
              >
                తెలుగు
              </button>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearMessages}
                aria-label="Clear mentor conversation"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F3F5FB] dark:hover:bg-[#1E2942]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5 min-h-[280px] max-h-[520px]">
            {messages.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#525B75] dark:text-[#94A3B8]">
                <p className="font-medium text-[#11182E] dark:text-white">Start a mentorship conversation</p>
                <p className="mt-1 text-xs">
                  Ask how to balance college studies with exam prep, request a weekly timetable, or review your practice scores.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl p-4 ${
                    m.role === 'user'
                      ? 'ml-auto max-w-[85%] bg-[#2563EB] text-white'
                      : 'border border-[#E4E7F1] bg-[#F9FAFD] dark:border-[#232D48] dark:bg-[#0F1629]'
                  }`}
                >
                  {m.role === 'user' ? (
                    <p className="whitespace-pre-wrap text-sm">{m.text}</p>
                  ) : (
                    <>
                      <p className="mb-1.5 text-[11px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                        Mentor · {m.subject}
                      </p>
                      <MarkdownView content={m.text} />
                    </>
                  )}
                </div>
              ))
            )}
            {loading && (
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#F3F0FF] px-3.5 py-2 text-xs font-medium text-[#6D28D9] dark:bg-[#2E1065]/40 dark:text-[#DDD6FE]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Preparing personalized guidance...
              </div>
            )}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askMentor();
            }}
            className="flex gap-2 border-t border-[#E4E7F1] p-4 dark:border-[#1E2942]"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask your mentor about study strategy, weak topics, or exam prep..."
              className="flex-1 rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3.5 py-2.5 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </section>

        {/* Right rail: Progress Snapshot + Core Exam Tips */}
        <div className="space-y-5 xl:col-span-4">
          <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
            <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
              Recorded Progress Snapshot
            </h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#525B75] dark:text-[#94A3B8]">Total study logged</dt>
                <dd className="font-mono font-semibold text-[#11182E] tabular-nums dark:text-white">
                  {totalMinutes} min
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B75] dark:text-[#94A3B8]">Papers attempted</dt>
                <dd className="font-mono font-semibold text-[#11182E] tabular-nums dark:text-white">
                  {practiceAttempts.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B75] dark:text-[#94A3B8]">Practice accuracy</dt>
                <dd className="font-mono font-semibold text-[#11182E] tabular-nums dark:text-white">
                  {avgPct !== null ? `${avgPct}%` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B75] dark:text-[#94A3B8]">Learning level</dt>
                <dd className="font-medium capitalize text-[#7C3AED] dark:text-[#C4B5FD]">{level}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]">
            <h3 className="font-display text-base font-bold text-[#11182E] dark:text-white">
              Exam Preparation Habits
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              {EXAM_TIPS.map((tip, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    0{i + 1}.
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
