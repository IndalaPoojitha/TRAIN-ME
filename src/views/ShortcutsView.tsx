import React, { useState } from 'react';
import { Heart, Plus, Trash2, X, Zap } from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import { ShortcutItem } from '../types';

interface ShortcutsViewProps {
  shortcuts: ShortcutItem[];
  searchQuery: string;
  favouriteShortcutIds: string[];
  onToggleFavourite: (id: string) => void;
  onAddShortcut: (item: ShortcutItem) => void;
  onDeleteCustomShortcut: (id: string) => void;
}

export const ShortcutsView: React.FC<ShortcutsViewProps> = ({
  shortcuts,
  searchQuery,
  favouriteShortcutIds,
  onToggleFavourite,
  onAddShortcut,
  onDeleteCustomShortcut,
}) => {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(ALL_SUBJECTS[0]);
  const [topic, setTopic] = useState('');
  const [formula, setFormula] = useState('');
  const [trickSummary, setTrickSummary] = useState('');
  const [stepsRaw, setStepsRaw] = useState('');
  const [exampleQ, setExampleQ] = useState('');
  const [exampleSol, setExampleSol] = useState('');

  const qLower = searchQuery.trim().toLowerCase();

  const filtered = shortcuts.filter((s) => {
    if (subjectFilter !== 'All' && s.subject !== subjectFilter) return false;
    if (onlyFavs && !favouriteShortcutIds.includes(s.id)) return false;
    if (!qLower) return true;
    return (
      s.title.toLowerCase().includes(qLower) ||
      s.topic.toLowerCase().includes(qLower) ||
      s.formula.toLowerCase().includes(qLower) ||
      s.subject.toLowerCase().includes(qLower)
    );
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !formula.trim()) return;
    const item: ShortcutItem = {
      id: `sc-custom-${Date.now()}`,
      title: title.trim(),
      subject,
      topic: topic.trim() || 'General',
      formula: formula.trim(),
      trickSummary: trickSummary.trim() || 'Custom shortcut saved by student.',
      steps: stepsRaw
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      exampleQuestion: exampleQ.trim() || 'Try applying this formula to a practice question.',
      exampleSolution: exampleSol.trim() || 'Substitute your values into the formula above.',
      timeSaved: 'Custom method',
      isSample: false,
    };
    onAddShortcut(item);
    setShowAdd(false);
    setTitle('');
    setTopic('');
    setFormula('');
    setTrickSummary('');
    setStepsRaw('');
    setExampleQ('');
    setExampleSol('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
            Shortcuts, Formulas & Tricks
          </h2>
          <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
            Step-by-step time-saving methods with worked examples. Save your favourites for rapid exam-eve recall.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" /> Add Shortcut
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[#C7D2FE] bg-white p-5 dark:border-[#312E81] dark:bg-[#131A2E]"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#11182E] dark:text-white">Create Personal Shortcut</h3>
            <button type="button" onClick={() => setShowAdd(false)} className="rounded p-1 text-[#64748B]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Shortcut title" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            <input required value={formula} onChange={(e) => setFormula(e.target.value)} placeholder="Core formula (e.g., S = D / T)" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 font-mono text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white">
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            <input value={trickSummary} onChange={(e) => setTrickSummary(e.target.value)} placeholder="When to use this trick" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm sm:col-span-2 dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            <textarea rows={2} value={stepsRaw} onChange={(e) => setStepsRaw(e.target.value)} placeholder="Steps (one per line)" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm sm:col-span-2 dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            <input value={exampleQ} onChange={(e) => setExampleQ(e.target.value)} placeholder="Example question" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            <input value={exampleSol} onChange={(e) => setExampleSol(e.target.value)} placeholder="Worked solution" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-[#D8DEEC] px-4 py-2 text-xs font-medium dark:border-[#2B3754] dark:text-[#CBD5E1]">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white">Save Shortcut</button>
          </div>
        </form>
      )}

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
          onClick={() => setOnlyFavs((f) => !f)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
            onlyFavs
              ? 'border-[#7C3AED] bg-[#F3F0FF] text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
              : 'border-[#E4E7F1] bg-white text-[#475569] hover:bg-[#F3F5FB] dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-[#CBD5E1]'
          }`}
        >
          <Heart className="h-4 w-4" /> Favourites ({favouriteShortcutIds.length})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center dark:border-[#2B3754] dark:bg-[#131A2E]">
          <Zap className="mx-auto h-8 w-8 text-[#94A3B8]" />
          <p className="mt-3 text-sm font-medium text-[#11182E] dark:text-white">No shortcuts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((item) => {
            const isFav = favouriteShortcutIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-xl border border-[#E4E7F1] bg-white p-5 dark:border-[#1E2942] dark:bg-[#131A2E]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
                    {item.subject} · {item.topic} · {item.timeSaved}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(item.id)}
                      aria-label={isFav ? 'Remove from favourites' : 'Save shortcut'}
                      className={`rounded-md p-1.5 transition-colors ${
                        isFav ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : 'text-[#94A3B8] hover:text-[#7C3AED]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    {!item.isSample && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomShortcut(item.id)}
                        aria-label="Delete custom shortcut"
                        className="rounded-md p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="mt-1 font-display text-lg font-bold text-[#11182E] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">{item.trickSummary}</p>

                <div className="mt-4 rounded-lg bg-[#F3F0FF] px-4 py-3 font-mono text-sm font-semibold text-[#5B21B6] dark:bg-[#2E1065]/45 dark:text-[#E9D5FF]">
                  {item.formula}
                </div>

                {item.steps.length > 0 && (
                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-[#334155] dark:text-[#CBD5E1]">
                    {item.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                )}

                <div className="mt-4 border-t border-[#E4E7F1] pt-3.5 text-sm dark:border-[#1E2942]">
                  <p className="font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                    Example: {item.exampleQuestion}
                  </p>
                  <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]">{item.exampleSolution}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
