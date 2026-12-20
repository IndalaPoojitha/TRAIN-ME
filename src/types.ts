export type ViewId =
  | 'dashboard'
  | 'books'
  | 'papers'
  | 'repeated'
  | 'shortcuts'
  | 'mentor'
  | 'ai'
  | 'notes'
  | 'profile';

export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';
export type AiLanguage = 'english' | 'telugu' | 'both';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  qualification: string;
  targetExam: string;
  learningLevel: LearningLevel;
  selectedSubjects: string[];
  dailyGoalMinutes: number;
  createdAt?: string;
}

export interface BookPage {
  pageNumber: number;
  heading: string;
  content: string;
  formula?: string;
}

export interface ReferenceBook {
  id: string;
  title: string;
  author: string;
  subject: string;
  topic: string;
  description: string;
  pagesCount: number;
  isSample: boolean;
  uploadedFileUrl?: string;
  uploadedMimeType?: string;
  coverImage?: string;
  addedAt: string;
  previewPages?: BookPage[];
}

export interface PaperQuestion {
  id: string;
  number: number;
  question: string;
  topic: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  marks: number;
}

export interface QuestionPaper {
  id: string;
  title: string;
  exam: string;
  subject: string;
  year: number;
  topic: string;
  durationMinutes: number;
  isSample: boolean;
  uploadedFileUrl?: string;
  addedAt: string;
  questions: PaperQuestion[];
}

export interface RepeatedQuestionCluster {
  id: string;
  representativeQuestion: string;
  subject: string;
  topic: string;
  appearances: number;
  importance: 'High Frequency' | 'Frequently Asked' | 'Repeated';
  answerText: string;
  explanation: string;
  sources: Array<{
    paperId: string;
    paperTitle: string;
    exam: string;
    year: number;
    questionNumber: number;
  }>;
}

export interface ShortcutItem {
  id: string;
  title: string;
  subject: string;
  topic: string;
  formula: string;
  trickSummary: string;
  steps: string[];
  exampleQuestion: string;
  exampleSolution: string;
  timeSaved: string;
  isSample: boolean;
}

export interface ShortNote {
  id: string;
  subject: string;
  chapter: string;
  topic: string;
  summary: string;
  definitions: Array<{ term: string; meaning: string }>;
  formulas: string[];
  diagram?: string;
  keyPoints: string[];
  isSample: boolean;
}

export interface DailyGoal {
  id: string;
  label: string;
  targetMinutes: number;
  completed: boolean;
}

export interface RecentItem {
  id: string;
  title: string;
  type: 'Book' | 'Paper' | 'Note' | 'Shortcut' | 'AI Doubt';
  subject: string;
  view: ViewId;
  accessedAt: string;
}

export interface PracticeAttempt {
  paperId: string;
  paperTitle: string;
  subject: string;
  score: number;
  total: number;
  completedAt: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  dueLabel: string;
  read: boolean;
  kind: 'reminder' | 'milestone' | 'update';
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  subject?: string;
  language?: AiLanguage;
  attachmentName?: string;
  attachmentType?: 'image' | 'pdf';
  attachmentPreviewUrl?: string;
  createdAt: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  subject: string;
  topicType: string;
  createdAt: string;
}

export interface BookBookmark {
  bookId: string;
  pageNumber: number;
  note: string;
  savedAt: string;
}

export interface WorkspaceState {
  customBooks: ReferenceBook[];
  customPapers: QuestionPaper[];
  customShortcuts: ShortcutItem[];
  bookmarkedBookIds: string[];
  bookPageBookmarks: BookBookmark[];
  bookmarkedNoteIds: string[];
  bookmarkedQuestionIds: string[];
  favouriteShortcutIds: string[];
  dailyGoals: DailyGoal[];
  recentItems: RecentItem[];
  practiceAttempts: PracticeAttempt[];
  reminders: ReminderItem[];
  subjectMinutesLogged: Record<string, number>;
  aiMessages: AiMessage[];
  mentorMessages: MentorMessage[];
}
