import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Plus,
  Repeat,
  MessageSquareText,
} from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import { RepeatedQuestionCluster } from '../types';

interface RepeatedQuestionsViewProps {
  clusters: RepeatedQuestionCluster[];
  totalPapersCount: number;
  searchQuery: string;
  bookmarkedQuestionIds: string[];
  onToggleBookmark: (id: string) => void;
  onGoAddPaper: () => void;
  onAskAi: (questionText: string, subject: string) => void;
}

export const RepeatedQuestionsView: React.FC<RepeatedQuestionsViewProps> = ({
  clusters,
  totalPapersCount,
  searchQuery,
  bookmarkedQuestionIds,
  onToggleBookmark,
  onGoAddPaper,
  onAskAi,
}) => {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [minAppearances, setMinAppearances] = useState(2);
  const [onlySaved, setOnlySaved] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(clusters[0]?.id || null);

  const qLower = searchQuery.trim().toLowerCase();

  const filtered = clusters.filter((c) => {
    if (subjectFilter !== 'All' && c.subject !== subjectFilter) return false;
    if (c.appearances < minAppearances) return false;
    if (onlySaved && !bookmarkedQuestionIds.includes(c.id)) return false;
    if (!qLower) return true;
    return (
      c.representativeQuestion.toLowerCase().includes(qLower) ||
      c.subject.toLowerCase().includes(qLower) ||
      c.topic.toLowerCase().includes(qLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
            Repeated Questions Analysis
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#525B75] dark:text-[#94A3B8]">
            Every repetition count below is calculated directly from the{' '}
            <span className="font-mono font-semibold text-[#11182E] tabular-nums dark:text-white">
              {totalPapersCount}
            </span>{' '}
            available question papers using text normalization and token similarity matching.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoAddPaper}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" /> Add Paper to Recalculate
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-lg border border-[#E4E7F1] bg-white px-3 py-2 text-sm text-[#11182E] dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
        >
          <option value="All">All Subjects</option>
          {ALL_SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={minAppearances}
          onChange={(e) => setMinAppearances(Number(e.target.value))}
          className="rounded-lg border border-[#E4E7F1] bg-white px-3 py-2 font-mono text-sm text-[#11182E] dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
        >
          <option value={2}>Appeared 2+ times</option>
          <option value={3}>Appeared 3+ times</option>
          <option value={4}>Appeared 4+ times</option>
        </select>

        <button
          type="button"
          onClick={() => setOnlySaved((s) => !s)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
            onlySaved
              ? 'border-[#7C3AED] bg-[#F3F0FF] text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
              : 'border-[#E4E7F1] bg-white text-[#475569] hover:bg-[#F3F5FB] dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-[#CBD5E1]'
          }`}
        >
          <Bookmark className="h-4 w-4" /> Bookmarked ({bookmarkedQuestionIds.length})
        </button>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center dark:border-[#2B3754] dark:bg-[#131A2E]">
          <Repeat className="mx-auto h-8 w-8 text-[#94A3B8]" />
          <p className="mt-3 text-sm font-medium text-[#11182E] dark:text-white">
            No repeated questions match these filters
          </p>
          <p className="mt-1 text-xs text-[#525B75] dark:text-[#94A3B8]">
            Lower the minimum count or add more previous question papers to uncover patterns.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isOpen = expandedId === item.id;
            const isSaved = bookmarkedQuestionIds.includes(item.id);
            const yearsText = item.sources.map((s) => s.year).join(', ');
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-[#E4E7F1] bg-white dark:border-[#1E2942] dark:bg-[#131A2E]"
              >
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
                      <span
                        className={`font-semibold ${
                          item.appearances >= 4
                            ? 'text-[#6D28D9] dark:text-[#C4B5FD]'
                            : 'text-[#1D4ED8] dark:text-[#93C5FD]'
                        }`}
                      >
                        {item.importance}
                      </span>
                      {' · '}
                      <span className="font-mono font-semibold text-[#11182E] tabular-nums dark:text-white">
                        Appeared {item.appearances} times
                      </span>
                      {' · '}
                      {item.subject} · {item.topic}
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark question'}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                        isSaved
                          ? 'bg-[#F3F0FF] text-[#6D28D9] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
                          : 'text-[#64748B] hover:bg-[#F3F5FB] dark:hover:bg-[#1E2942]'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-[#11182E] dark:text-white">
                    {item.representativeQuestion}
                  </h3>

                  <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Detected in years: <span className="font-mono tabular-nums">{yearsText}</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] dark:bg-[#1D3566]/50 dark:text-[#93C5FD]"
                    >
                      {isOpen ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" /> Hide Answer & Sources
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" /> View Answer & Sources
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(
                          `Solve this frequently repeated exam question step by step and share the fastest shortcut:\n\n${item.representativeQuestion}`,
                          item.subject
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C3AED] hover:underline dark:text-[#C4B5FD]"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" /> Explain with AI (EN / తెలుగు)
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-[#E4E7F1] bg-[#F9FAFD] p-5 dark:border-[#1E2942] dark:bg-[#0F1629]">
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                        Verified Answer: {item.answerText}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                        {item.explanation}
                      </p>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                        Matched Paper Occurrences ({item.sources.length})
                      </p>
                      <ul className="space-y-1.5 text-xs text-[#525B75] dark:text-[#94A3B8]">
                        {item.sources.map((src, i) => (
                          <li key={`${src.paperId}-${src.questionNumber}-${i}`}>
                            <span className="font-mono font-medium text-[#11182E] tabular-nums dark:text-white">
                              {src.year}
                            </span>
                            {' · '}
                            {src.exam} · {src.paperTitle} (Q{src.questionNumber})
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
