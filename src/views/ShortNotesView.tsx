import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Download,
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import { ShortNote } from '../types';
import { downloadNoteAsPdf } from '../utils/pdfGenerator';

interface ShortNotesViewProps {
  notes: ShortNote[];
  searchQuery: string;
  initialSubject?: string;
  bookmarkedNoteIds: string[];
  onToggleBookmark: (id: string) => void;
}

export const ShortNotesView: React.FC<ShortNotesViewProps> = ({
  notes,
  searchQuery,
  initialSubject = 'All',
  bookmarkedNoteIds,
  onToggleBookmark,
}) => {
  const [subjectFilter, setSubjectFilter] = useState(initialSubject);
  const [onlySaved, setOnlySaved] = useState(false);
  const [revisionMode, setRevisionMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const qLower = searchQuery.trim().toLowerCase();

  const filtered = notes.filter((n) => {
    if (subjectFilter !== 'All' && n.subject !== subjectFilter) return false;
    if (onlySaved && !bookmarkedNoteIds.includes(n.id)) return false;
    if (!qLower) return true;
    return (
      n.topic.toLowerCase().includes(qLower) ||
      n.chapter.toLowerCase().includes(qLower) ||
      n.subject.toLowerCase().includes(qLower) ||
      n.summary.toLowerCase().includes(qLower)
    );
  });

  // Quick Revision Flashcard Mode
  if (revisionMode && filtered.length > 0) {
    const safeIdx = Math.min(cardIndex, filtered.length - 1);
    const active = filtered[safeIdx];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
              Quick Revision Mode
            </h2>
            <p className="mt-1 font-mono text-xs text-[#525B75] tabular-nums dark:text-[#94A3B8]">
              Card {safeIdx + 1} of {filtered.length} · {active.subject}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRevisionMode(false);
              setRevealed(false);
            }}
            className="rounded-lg border border-[#D8DEEC] bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-white"
          >
            Exit Revision Mode
          </button>
        </div>

        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E4E7F1] bg-white p-7 shadow-sm sm:p-9 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
            {active.chapter}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold text-[#11182E] dark:text-white">
            {active.topic}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
            {active.summary}
          </p>

          {!revealed ? (
            <div className="mt-8 rounded-xl border border-dashed border-[#C7D2FE] bg-[#F3F0FF]/50 p-8 text-center dark:border-[#4C1D95] dark:bg-[#2E1065]/25">
              <p className="text-sm font-medium text-[#4C1D95] dark:text-[#E9D5FF]">
                Recall the key definitions, formulas, and rules in your head first.
              </p>
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="mt-4 rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
              >
                Reveal Key Points & Formulas
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-5 border-t border-[#E4E7F1] pt-5 dark:border-[#1E2942]">
              <div>
                <h4 className="mb-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                  Formulas to Remember
                </h4>
                <div className="space-y-1.5 rounded-lg bg-[#F3F0FF] p-3.5 font-mono text-xs text-[#5B21B6] dark:bg-[#2E1065]/40 dark:text-[#E9D5FF]">
                  {active.formulas.map((f, i) => (
                    <p key={i}>{f}</p>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                  Key Revision Points
                </h4>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#334155] dark:text-[#CBD5E1]">
                  {active.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setRevealed(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#11182E] dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Hide Again
              </button>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-[#E4E7F1] pt-4 dark:border-[#1E2942]">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                setRevealed(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#F3F5FB] disabled:opacity-40 dark:text-white dark:hover:bg-[#1E2942]"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <button
              type="button"
              onClick={() => downloadNoteAsPdf(active)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </button>
            <button
              type="button"
              disabled={safeIdx === filtered.length - 1}
              onClick={() => {
                setCardIndex((i) => Math.min(filtered.length - 1, i + 1));
                setRevealed(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#F3F5FB] disabled:opacity-40 dark:text-white dark:hover:bg-[#1E2942]"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
            Chapter-wise Short Notes
          </h2>
          <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
            Concise definitions, formulas, diagrams, and downloadable PDF packs built for fast revision.
          </p>
        </div>
        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={() => {
            setCardIndex(0);
            setRevealed(false);
            setRevisionMode(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
        >
          <Layers className="h-4 w-4" /> Quick Revision Mode
        </button>
      </div>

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

        <button
          type="button"
          onClick={() => setOnlySaved((s) => !s)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
            onlySaved
              ? 'border-[#7C3AED] bg-[#F3F0FF] text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
              : 'border-[#E4E7F1] bg-white text-[#475569] hover:bg-[#F3F5FB] dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-[#CBD5E1]'
          }`}
        >
          <Bookmark className="h-4 w-4" /> Saved Notes ({bookmarkedNoteIds.length})
        </button>
      </div>

      <div className="space-y-5">
        {filtered.map((note) => {
          const isSaved = bookmarkedNoteIds.includes(note.id);
          return (
            <article
              key={note.id}
              className="rounded-xl border border-[#E4E7F1] bg-white p-6 dark:border-[#1E2942] dark:bg-[#131A2E]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
                    {note.subject} · {note.chapter}
                    {note.isSample ? ' · Sample Note' : ''}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#11182E] dark:text-white">
                    {note.topic}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(note.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSaved
                        ? 'border-[#7C3AED] bg-[#F3F0FF] text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#2E1065]/50 dark:text-[#DDD6FE]'
                        : 'border-[#D8DEEC] bg-white text-[#475569] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadNoteAsPdf(note)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </button>
                </div>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                {note.summary}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <h4 className="mb-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                      Key Definitions
                    </h4>
                    <dl className="space-y-2 text-sm">
                      {note.definitions.map((d) => (
                        <div key={d.term}>
                          <dt className="font-semibold text-[#11182E] dark:text-white">{d.term}</dt>
                          <dd className="text-[#475569] dark:text-[#CBD5E1]">{d.meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div>
                    <h4 className="mb-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                      Revision Key Points
                    </h4>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-[#334155] dark:text-[#CBD5E1]">
                      {note.keyPoints.map((kp, i) => (
                        <li key={i}>{kp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="mb-2 text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                      Important Formulas
                    </h4>
                    <div className="space-y-1.5 rounded-xl bg-[#F3F0FF] p-4 font-mono text-xs text-[#5B21B6] dark:bg-[#2E1065]/40 dark:text-[#E9D5FF]">
                      {note.formulas.map((f, i) => (
                        <p key={i}>{f}</p>
                      ))}
                    </div>
                  </div>
                  {note.diagram && (
                    <div>
                      <h4 className="mb-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                        Concept Diagram
                      </h4>
                      <pre className="overflow-x-auto rounded-xl border border-[#E4E7F1] bg-[#F7F8FC] p-4 font-mono text-xs leading-relaxed text-[#1E293B] dark:border-[#232D48] dark:bg-[#0D1326] dark:text-[#E2E8F0]">
                        {note.diagram}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
