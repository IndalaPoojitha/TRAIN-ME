import { QuestionPaper, RepeatedQuestionCluster } from '../types';

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'a', 'an', 'of', 'in', 'to', 'for', 'on', 'at',
  'by', 'with', 'from', 'and', 'or', 'what', 'which', 'how', 'when', 'where', 'who',
  'find', 'calculate', 'following', 'given', 'if', 'then', 'that', 'this', 'its', 'be',
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s%]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): Set<string> {
  const normalized = normalizeText(text);
  const tokens = normalized
    .split(' ')
    .filter((tok) => tok.length > 1 && !STOP_WORDS.has(tok));
  return new Set(tokens);
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function stableHash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) >>> 0;
  }
  return `rq-${hash.toString(36)}`;
}

/**
 * Genuinely detects repeated questions strictly from the provided question papers.
 * Uses exact normalized matching + token Jaccard similarity (>= 0.68 within the same subject).
 * Zero fabricated counts.
 */
export function computeRepeatedQuestions(papers: QuestionPaper[]): RepeatedQuestionCluster[] {
  interface InternalCluster {
    subject: string;
    topic: string;
    representativeQuestion: string;
    normalizedKey: string;
    tokens: Set<string>;
    answerText: string;
    explanation: string;
    sources: RepeatedQuestionCluster['sources'];
  }

  const clusters: InternalCluster[] = [];

  for (const paper of papers) {
    for (const q of paper.questions) {
      if (!q.question || !q.question.trim()) continue;
      const norm = normalizeText(q.question);
      const tokens = tokenize(q.question);
      const answerText = q.options[q.correctIndex] ?? 'Answer provided in paper key';

      let matched: InternalCluster | undefined;
      for (const c of clusters) {
        if (c.subject.toLowerCase() !== paper.subject.toLowerCase()) continue;
        if (c.normalizedKey === norm || jaccardSimilarity(c.tokens, tokens) >= 0.68) {
          matched = c;
          break;
        }
      }

      const sourceEntry = {
        paperId: paper.id,
        paperTitle: paper.title,
        exam: paper.exam,
        year: paper.year,
        questionNumber: q.number,
      };

      if (matched) {
        // Avoid double-counting the exact same paper + question number
        const exists = matched.sources.some(
          (s) => s.paperId === paper.id && s.questionNumber === q.number
        );
        if (!exists) {
          matched.sources.push(sourceEntry);
        }
      } else {
        clusters.push({
          subject: paper.subject,
          topic: q.topic || paper.topic,
          representativeQuestion: q.question,
          normalizedKey: norm,
          tokens,
          answerText,
          explanation: q.explanation,
          sources: [sourceEntry],
        });
      }
    }
  }

  // Only include genuinely repeated questions (appearance count >= 2)
  return clusters
    .filter((c) => c.sources.length >= 2)
    .map((c) => {
      const count = c.sources.length;
      const importance: RepeatedQuestionCluster['importance'] =
        count >= 4 ? 'High Frequency' : count === 3 ? 'Frequently Asked' : 'Repeated';
      const sortedSources = [...c.sources].sort((a, b) => b.year - a.year);
      return {
        id: stableHash(`${c.subject}|${c.normalizedKey}`),
        representativeQuestion: c.representativeQuestion,
        subject: c.subject,
        topic: c.topic,
        appearances: count,
        importance,
        answerText: c.answerText,
        explanation: c.explanation,
        sources: sortedSources,
      };
    })
    .sort((a, b) => b.appearances - a.appearances || a.subject.localeCompare(b.subject));
}
