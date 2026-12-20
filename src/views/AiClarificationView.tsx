import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  Image as ImageIcon,
  FileText,
  X,
  Loader2,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';
import { AI_ASSISTANT_IMAGE, ALL_SUBJECTS } from '../data/sampleData';
import { AiLanguage, AiMessage, LearningLevel } from '../types';
import { apiRequest, readFileAsDataUrl } from '../utils/api';
import { MarkdownView } from '../components/MarkdownView';

interface AiClarificationViewProps {
  messages: AiMessage[];
  onAppendMessages: (msgs: AiMessage[]) => void;
  onClearMessages: () => void;
  prefillPrompt?: { text: string; subject: string } | null;
  onConsumePrefill: () => void;
  defaultLevel?: LearningLevel;
}

const SAMPLE_PROMPTS = [
  { label: 'Time & Work shortcut', text: 'Explain the LCM method for Time and Work with a beginner-friendly example.' },
  { label: 'తెలుగులో న్యూటన్ నియమాలు', text: 'న్యూటన్ యొక్క మూడు గమన నియమాలను సులభమైన ఉదాహరణలతో తెలుగులో వివరించండి.' },
  { label: 'OSI 7 Layers diagram', text: 'Draw a clear diagram of the 7 OSI layers and explain what each layer does.' },
  { label: 'Percentage trick', text: 'How do I mentally calculate 15% and 12.5% of any number quickly?' },
];

export const AiClarificationView: React.FC<AiClarificationViewProps> = ({
  messages,
  onAppendMessages,
  onClearMessages,
  prefillPrompt,
  onConsumePrefill,
  defaultLevel = 'beginner',
}) => {
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState(ALL_SUBJECTS[0]);
  const [language, setLanguage] = useState<AiLanguage>('english');
  const [level, setLevel] = useState<LearningLevel>(defaultLevel);
  const [attachment, setAttachment] = useState<{
    name: string;
    mimeType: string;
    dataUrl: string;
    kind: 'image' | 'pdf';
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefillPrompt) {
      setQuestion(prefillPrompt.text);
      if (prefillPrompt.subject) setSubject(prefillPrompt.subject);
      onConsumePrefill();
    }
  }, [prefillPrompt, onConsumePrefill]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, loading]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setError('Please upload a PNG, JPEG, WebP image of a question, or a PDF file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Please keep images and PDFs under 10 MB for AI clarification.');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAttachment({
        name: file.name,
        mimeType: file.type,
        dataUrl,
        kind: file.type === 'application/pdf' ? 'pdf' : 'image',
      });
    } catch {
      setError('Unable to read the selected file.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (overrideText?: string) => {
    const qText = (overrideText ?? question).trim();
    if (!qText && !attachment) return;
    setError(null);

    const activeAttachment = attachment;
    const userMsg: AiMessage = {
      id: `ai-u-${Date.now()}`,
      role: 'user',
      text: qText || `Attached ${activeAttachment?.kind === 'pdf' ? 'PDF document' : 'handwritten question image'}: ${activeAttachment?.name}`,
      subject,
      language,
      attachmentName: activeAttachment?.name,
      attachmentType: activeAttachment?.kind,
      attachmentPreviewUrl: activeAttachment?.kind === 'image' ? activeAttachment.dataUrl : undefined,
      createdAt: new Date().toISOString(),
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    onAppendMessages([userMsg]);
    if (!overrideText) setQuestion('');
    setAttachment(null);
    setLoading(true);

    try {
      const res = await apiRequest<{ answer: string }>('/api/ai/clarify', {
        method: 'POST',
        body: JSON.stringify({
          question: qText,
          subject,
          language,
          level,
          history: historyPayload,
          attachment: activeAttachment
            ? {
                mimeType: activeAttachment.mimeType,
                data: activeAttachment.dataUrl,
                name: activeAttachment.name,
              }
            : undefined,
        }),
      });

      onAppendMessages([
        {
          id: `ai-a-${Date.now()}`,
          role: 'assistant',
          text: res.answer,
          subject,
          language,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get an AI explanation right now.');
    } finally {
      setLoading(false);
    }
  };

  const copyAnswer = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[560px] flex-col overflow-hidden rounded-2xl border border-[#E4E7F1] bg-white dark:border-[#1E2942] dark:bg-[#131A2E]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7F1] px-4 py-3 sm:px-5 dark:border-[#1E2942]">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Subject context"
            className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-2.5 py-1.5 text-xs font-medium text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
          >
            {ALL_SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as LearningLevel)}
            aria-label="Explanation depth"
            className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-2.5 py-1.5 text-xs font-medium text-[#11182E] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
          >
            <option value="beginner">Beginner-friendly</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Exam Shortcut + Rigor</option>
          </select>

          <div className="flex items-center gap-0.5 rounded-lg bg-[#F3F5FB] p-0.5 dark:bg-[#0D1326]">
            {(
              [
                ['english', 'English'],
                ['telugu', 'తెలుగు'],
                ['both', 'EN + తెలుగు'],
              ] as Array<[AiLanguage, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setLanguage(val)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  language === val
                    ? 'bg-white text-[#1D4ED8] shadow-xs dark:bg-[#1D2842] dark:text-[#93C5FD]'
                    : 'text-[#525B75] hover:text-[#11182E] dark:text-[#94A3B8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearMessages}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F3F5FB] dark:hover:bg-[#1E2942]"
          >
            <Trash2 className="h-3.5 w-3.5" /> New Session
          </button>
        )}
      </div>

      {/* Message stream */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            <img
              src={AI_ASSISTANT_IMAGE}
              alt="Geometric compass illustration representing learning clarity"
              referrerPolicy="no-referrer"
              className="h-28 w-28 rounded-2xl border border-[#E4E7F1] object-cover dark:border-[#232D48]"
            />
            <h2 className="mt-5 font-display text-2xl font-bold text-[#11182E] dark:text-white">
              Ask Any Doubt — English or Telugu
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525B75] dark:text-[#94A3B8]">
              Type a question, attach a photo of a handwritten problem, or upload a PDF page. Get step-by-step explanations, worked examples, and follow-up support.
            </p>
            <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SAMPLE_PROMPTS.map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => handleSend(sp.text)}
                  className="rounded-xl border border-[#E4E7F1] bg-[#F9FAFD] p-3.5 text-left transition-colors hover:border-[#2563EB]/60 hover:bg-[#EFF6FF]/60 dark:border-[#232D48] dark:bg-[#0F1629] dark:hover:border-[#60A5FA]/50"
                >
                  <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">{sp.label}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#525B75] dark:text-[#94A3B8]">{sp.text}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === 'user'
                    ? 'ml-auto max-w-[85%] rounded-2xl bg-[#2563EB] px-4 py-3 text-white'
                    : 'rounded-2xl border border-[#E4E7F1] bg-[#F9FAFD] p-5 dark:border-[#232D48] dark:bg-[#0F1629]'
                }
              >
                {m.role === 'user' ? (
                  <div className="space-y-2">
                    {m.attachmentPreviewUrl && (
                      <img
                        src={m.attachmentPreviewUrl}
                        alt={m.attachmentName || 'Uploaded handwritten question'}
                        referrerPolicy="no-referrer"
                        className="max-h-56 rounded-lg border border-white/25 object-contain"
                      />
                    )}
                    {m.attachmentName && m.attachmentType === 'pdf' && (
                      <div className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1 text-xs">
                        <FileText className="h-3.5 w-3.5" /> {m.attachmentName}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                  </div>
                ) : (
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                        TRAIN ME Tutor · {m.subject || subject}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyAnswer(m.id, m.text)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[#64748B] hover:bg-[#E4E7F1]/60 dark:hover:bg-[#1E2942]"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                    <MarkdownView content={m.text} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#F3F0FF] px-4 py-3 text-sm font-medium text-[#6D28D9] dark:bg-[#2E1065]/40 dark:text-[#DDD6FE]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Working out a clear step-by-step explanation...
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-[#E4E7F1] bg-white p-4 dark:border-[#1E2942] dark:bg-[#131A2E]">
        {error && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {attachment && (
          <div className="mb-2.5 flex items-center gap-2.5 rounded-lg border border-[#DDD6FE] bg-[#F3F0FF] px-3 py-2 text-xs text-[#5B21B6] dark:border-[#4C1D95] dark:bg-[#2E1065]/40 dark:text-[#E9D5FF]">
            {attachment.kind === 'image' ? (
              <ImageIcon className="h-4 w-4 shrink-0" />
            ) : (
              <FileText className="h-4 w-4 shrink-0" />
            )}
            <span className="truncate font-medium">{attachment.name}</span>
            <button
              type="button"
              onClick={() => setAttachment(null)}
              aria-label="Remove attachment"
              className="ml-auto rounded p-0.5 hover:bg-black/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-end gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload handwritten photo or PDF"
            aria-label="Upload image or PDF"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8DEEC] bg-[#F7F8FC] text-[#475569] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-[#CBD5E1]"
          >
            <Paperclip className="h-5 w-5" />
          </button>

          <textarea
            rows={1}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              language === 'telugu'
                ? 'మీ సందేహాన్ని తెలుగులో లేదా ఇంగ్లీష్‌లో టైప్ చేయండి...'
                : 'Type your doubt or ask a follow-up question (Shift+Enter for new line)...'
            }
            className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-[#D8DEEC] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#11182E] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
          />

          <button
            type="submit"
            disabled={loading || (!question.trim() && !attachment)}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Explain</span>
          </button>
        </form>
      </div>
    </div>
  );
};
