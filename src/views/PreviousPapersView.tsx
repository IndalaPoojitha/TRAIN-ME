import React, { useState } from 'react';
import {
  FileText,
  Download,
  Play,
  Plus,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Trash2,
  X,
  Eye,
} from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import { PaperQuestion, PracticeAttempt, QuestionPaper } from '../types';
import { downloadPaperAsPdf } from '../utils/pdfGenerator';

interface PreviousPapersViewProps {
  papers: QuestionPaper[];
  searchQuery: string;
  onAddPaper: (paper: QuestionPaper) => void;
  onDeleteCustomPaper: (paperId: string) => void;
  onCompletePractice: (attempt: PracticeAttempt) => void;
  onOpenPaperInAi: (prompt: string, subject: string) => void;
}

export const PreviousPapersView: React.FC<PreviousPapersViewProps> = ({
  papers,
  searchQuery,
  onAddPaper,
  onDeleteCustomPaper,
  onCompletePractice,
  onOpenPaperInAi,
}) => {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [examFilter, setExamFilter] = useState('All');

  // Active Practice / Answer Key View
  const [activePaper, setActivePaper] = useState<QuestionPaper | null>(null);
  const [mode, setMode] = useState<'practice' | 'solutions'>('practice');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Add Paper Modal / Form
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newExam, setNewExam] = useState('');
  const [newSubject, setNewSubject] = useState(ALL_SUBJECTS[0]);
  const [newYear, setNewYear] = useState(2025);
  const [newTopic, setNewTopic] = useState('');
  const [qText, setQText] = useState('');
  const [qTopic, setQTopic] = useState('Time & Work');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExp, setQExp] = useState('');
  const [draftQuestions, setDraftQuestions] = useState<PaperQuestion[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const years = Array.from(new Set(papers.map((p) => p.year))).sort((a, b) => b - a);
  const exams = Array.from(new Set(papers.map((p) => p.exam))).sort();
  const qLower = searchQuery.trim().toLowerCase();

  const filtered = papers.filter((p) => {
    if (subjectFilter !== 'All' && p.subject !== subjectFilter) return false;
    if (yearFilter !== 'All' && String(p.year) !== yearFilter) return false;
    if (examFilter !== 'All' && p.exam !== examFilter) return false;
    if (!qLower) return true;
    return (
      p.title.toLowerCase().includes(qLower) ||
      p.exam.toLowerCase().includes(qLower) ||
      p.subject.toLowerCase().includes(qLower) ||
      p.topic.toLowerCase().includes(qLower)
    );
  });

  const startPaper = (paper: QuestionPaper, nextMode: 'practice' | 'solutions') => {
    setActivePaper(paper);
    setMode(nextMode);
    setAnswers({});
    setSubmitted(nextMode === 'solutions');
  };

  const handleSubmitPractice = () => {
    if (!activePaper) return;
    let score = 0;
    for (const q of activePaper.questions) {
      if (answers[q.id] === q.correctIndex) score += 1;
    }
    setSubmitted(true);
    onCompletePractice({
      paperId: activePaper.id,
      paperTitle: activePaper.title,
      subject: activePaper.subject,
      score,
      total: activePaper.questions.length,
      completedAt: new Date().toISOString(),
    });
  };

  const handleAddDraftQuestion = () => {
    setFormError(null);
    if (!qText.trim() || !qOptA.trim() || !qOptB.trim()) {
      setFormError('Enter the question text and at least Options A and B.');
      return;
    }
    const opts = [qOptA, qOptB, qOptC, qOptD].map((o) => o.trim()).filter(Boolean);
    const nextQ: PaperQuestion = {
      id: `dq-${Date.now()}-${draftQuestions.length}`,
      number: draftQuestions.length + 1,
      question: qText.trim(),
      topic: qTopic.trim() || 'General',
      options: opts,
      correctIndex: Math.min(qCorrect, opts.length - 1),
      explanation: qExp.trim() || 'Explanation added with paper.',
      marks: 2,
    };
    setDraftQuestions((prev) => [...prev, nextQ]);
    setQText('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQExp('');
  };

  const handleSavePaper = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newTitle.trim() || !newExam.trim()) {
      setFormError('Please provide both the paper title and examination name.');
      return;
    }
    if (draftQuestions.length === 0) {
      setFormError('Add at least one question before saving the paper (so it can also feed Repeated Questions analysis).');
      return;
    }

    const paper: QuestionPaper = {
      id: `paper-custom-${Date.now()}`,
      title: newTitle.trim(),
      exam: newExam.trim(),
      subject: newSubject,
      year: Number(newYear) || new Date().getFullYear(),
      topic: newTopic.trim() || 'Mixed Topics',
      durationMinutes: Math.max(10, draftQuestions.length * 3),
      isSample: false,
      addedAt: new Date().toISOString().slice(0, 10),
      questions: draftQuestions,
    };

    onAddPaper(paper);
    setShowAdd(false);
    setNewTitle('');
    setNewExam('');
    setNewTopic('');
    setDraftQuestions([]);
  };

  // Active Practice / Solution View
  if (activePaper) {
    const correctCount = activePaper.questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActivePaper(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Papers
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadPaperAsPdf(activePaper, true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DEEC] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-[#E2E8F0]"
            >
              <Download className="h-3.5 w-3.5" /> Download with Key
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E7F1] bg-white p-6 dark:border-[#1E2942] dark:bg-[#131A2E]">
          <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
            {activePaper.exam} · {activePaper.subject} · {activePaper.year}
            {activePaper.isSample ? ' · Sample Paper' : ''}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#11182E] dark:text-white">
            {activePaper.title}
          </h2>
          <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
            {mode === 'practice'
              ? `Select your answers for all ${activePaper.questions.length} questions, then submit to check your score and explanations.`
              : 'Viewing official answer key and step-by-step explanations.'}
          </p>

          {submitted && mode === 'practice' && (
            <div className="mt-5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 dark:border-[#1E40AF] dark:bg-[#1D3566]/40">
              <p className="font-display text-lg font-bold text-[#1E3A8A] tabular-nums dark:text-[#DBEAFE]">
                Score: {correctCount} / {activePaper.questions.length} (
                {Math.round((correctCount / Math.max(1, activePaper.questions.length)) * 100)}%)
              </p>
              <p className="mt-0.5 text-xs text-[#1E40AF] dark:text-[#BFDBFE]">
                Recorded in your progress tracker and mentor performance review.
              </p>
            </div>
          )}

          <div className="mt-6 space-y-6">
            {activePaper.questions.map((q) => {
              const userChoice = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="border-t border-[#E4E7F1] pt-5 first:border-t-0 first:pt-0 dark:border-[#1E2942]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525B75] dark:text-[#94A3B8]">
                    <span className="font-mono font-medium">Question {q.number} · {q.topic}</span>
                    <span className="font-mono tabular-nums">{q.marks} marks</span>
                  </div>
                  <p className="mt-2 text-[15px] font-medium text-[#11182E] dark:text-white">
                    {q.question}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const isSelected = userChoice === idx;
                      const isCorrect = idx === q.correctIndex;
                      let style =
                        'border-[#E4E7F1] bg-[#F9FAFD] text-[#334155] hover:border-[#2563EB]/60 dark:border-[#232D48] dark:bg-[#0D1326] dark:text-[#CBD5E1]';
                      if (submitted) {
                        if (isCorrect) {
                          style =
                            'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200';
                        } else if (isSelected && !isCorrect) {
                          style =
                            'border-red-400 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950/40 dark:text-red-200';
                        }
                      } else if (isSelected) {
                        style =
                          'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#60A5FA] dark:bg-[#1D3566]/50 dark:text-[#DBEAFE]';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${style}`}
                        >
                          <span>
                            <span className="mr-2 font-mono text-xs font-semibold">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            {opt}
                          </span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {submitted && isSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="mt-3 rounded-lg bg-[#F3F0FF] p-3.5 text-xs leading-relaxed text-[#4C1D95] dark:bg-[#2E1065]/40 dark:text-[#E9D5FF]">
                      <p className="font-semibold">
                        Answer: {String.fromCharCode(65 + q.correctIndex)}) {q.options[q.correctIndex]}
                      </p>
                      <p className="mt-1">{q.explanation}</p>
                      <button
                        type="button"
                        onClick={() => onOpenPaperInAi(`Explain this exam question step by step for a beginner:\n\n${q.question}\nOptions: ${q.options.join(', ')}`, activePaper.subject)}
                        className="mt-2 font-semibold text-[#6D28D9] underline dark:text-[#C4B5FD]"
                      >
                        Ask AI Tutor for a deeper / Telugu explanation
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {mode === 'practice' && !submitted && (
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleSubmitPractice}
                className="rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Submit & Check Answers
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
            Previous Question Papers
          </h2>
          <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
            Filter by examination, subject, and year. Papers added here automatically feed the Repeated Questions detector.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" />
          Add Question Paper
        </button>
      </div>

      {/* Add paper form */}
      {showAdd && (
        <form
          onSubmit={handleSavePaper}
          className="rounded-xl border border-[#C7D2FE] bg-white p-5 dark:border-[#312E81] dark:bg-[#131A2E]"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#11182E] dark:text-white">
              Add Structured Question Paper
            </h3>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-md p-1 text-[#64748B] hover:bg-[#F3F5FB] dark:hover:bg-[#1E2942]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {formError && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Paper title"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm sm:col-span-2 dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <input
              type="text"
              value={newExam}
              onChange={(e) => setNewExam(e.target.value)}
              placeholder="Exam (e.g., SSC CGL)"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <input
              type="number"
              min={1990}
              max={2030}
              value={newYear}
              onChange={(e) => setNewYear(Number(e.target.value))}
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 font-mono text-sm tabular-nums dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm sm:col-span-2 dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            >
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Main topic"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm sm:col-span-2 dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
          </div>

          <div className="mt-4 border-t border-[#E4E7F1] pt-4 dark:border-[#1E2942]">
            <p className="mb-2 text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Add Questions ({draftQuestions.length} added)
            </p>
            <textarea
              rows={2}
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Paste or type a question..."
              className="w-full rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <input value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="Option A" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
              <input value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
              <input value={qOptC} onChange={(e) => setQOptC(e.target.value)} placeholder="Option C" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
              <input value={qOptD} onChange={(e) => setQOptD(e.target.value)} placeholder="Option D" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input value={qTopic} onChange={(e) => setQTopic(e.target.value)} placeholder="Question topic" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
              <select value={qCorrect} onChange={(e) => setQCorrect(Number(e.target.value))} className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white">
                <option value={0}>Correct: Option A</option>
                <option value={1}>Correct: Option B</option>
                <option value={2}>Correct: Option C</option>
                <option value={3}>Correct: Option D</option>
              </select>
              <input value={qExp} onChange={(e) => setQExp(e.target.value)} placeholder="Short explanation" className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white" />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleAddDraftQuestion}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#EFF6FF] dark:border-[#60A5FA] dark:text-[#93C5FD]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Question to Draft
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save Paper
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-lg border border-[#E4E7F1] bg-white px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
        >
          <option value="All">All Subjects</option>
          {ALL_SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="rounded-lg border border-[#E4E7F1] bg-white px-3 py-2 font-mono text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
        >
          <option value="All">All Years</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>{y}</option>
          ))}
        </select>
        <select
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value)}
          className="rounded-lg border border-[#E4E7F1] bg-white px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
        >
          <option value="All">All Examinations</option>
          {exams.map((ex) => (
            <option key={ex} value={ex}>{ex}</option>
          ))}
        </select>
      </div>

      {/* Papers list */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center dark:border-[#2B3754] dark:bg-[#131A2E]">
          <FileText className="mx-auto h-8 w-8 text-[#94A3B8]" />
          <p className="mt-3 text-sm font-medium text-[#11182E] dark:text-white">No papers match these filters</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E4E7F1] bg-white dark:border-[#1E2942] dark:bg-[#131A2E]">
          <ul className="divide-y divide-[#E4E7F1] dark:divide-[#1E2942]">
            {filtered.map((paper) => (
              <li
                key={paper.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
                    {paper.exam} · {paper.subject} ·{' '}
                    <span className="font-mono tabular-nums">{paper.year}</span>
                    {paper.isSample ? ' · Sample' : ' · Uploaded'}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#11182E] dark:text-white">
                    {paper.title}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                    {paper.questions.length} question{paper.questions.length !== 1 ? 's' : ''} · {paper.durationMinutes} min · {paper.topic}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startPaper(paper, 'practice')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#1D4ED8]"
                  >
                    <Play className="h-3.5 w-3.5" /> Practice
                  </button>
                  <button
                    type="button"
                    onClick={() => startPaper(paper, 'solutions')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DEEC] bg-white px-3 py-2 text-xs font-medium text-[#334155] whitespace-nowrap hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-[#E2E8F0]"
                  >
                    <Eye className="h-3.5 w-3.5" /> Answer Key
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadPaperAsPdf(paper, false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D8DEEC] bg-white px-3 py-2 text-xs font-medium text-[#334155] whitespace-nowrap hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-[#E2E8F0]"
                    title="Download question paper PDF"
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </button>
                  {!paper.isSample && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomPaper(paper.id)}
                      aria-label="Delete paper"
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
