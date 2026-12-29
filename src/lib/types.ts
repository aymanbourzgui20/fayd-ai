export type Track = "PC" | "SM";
export type Language = "fr" | "ar" | "darija";
export type Subject = "Mathématiques" | "Physique-Chimie";

export type Profile = {
  id: string;
  display_name: string;
  educational_level: string;
  track: Track;
  preferred_language: Language;
  learning_goal: string | null;
  created_at?: string;
};

export type Conversation = {
  id: string;
  title: string;
  subject: string;
  chapter: string | null;
  updated_at: string;
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
};

export type ExerciseContext = {
  exerciseId: string;
  chapterTitle: string;
  prompt: string;
  studentAttempt?: string;
  mode?: "hint" | "check" | "explain";
};

export type LessonSection = {
  title: string;
  summary: string;
  formula?: string;
  example?: string;
};

export type MemoryCard = {
  id: string;
  prompt: string;
  answer: string;
  tip?: string;
};

export type ExerciseKind = "mcq" | "numeric" | "guided";

export type ExerciseItem = {
  id: string;
  title: string;
  kind: ExerciseKind;
  difficulty: "Essentiel" | "Bac" | "Approfondissement";
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  acceptedAnswers?: string[];
  numericTolerance?: number;
  unit?: string;
  hints: string[];
  solution: string;
};

export type ChapterModule = {
  id: string;
  subject: Subject;
  title: string;
  tracks: Track[];
  estimatedMinutes: number;
  overview: string;
  pitfall: string;
  lessonSections: LessonSection[];
  cards: MemoryCard[];
  exercises: ExerciseItem[];
};

export type FlashcardState = {
  status: "learning" | "mastered";
  streak: number;
  nextReviewAt: string;
  lastReviewedAt: string;
};

export type ExerciseState = {
  solved: boolean;
  attempts: number;
  lastAttempt?: string;
  updatedAt: string;
};

export type LearningProgress = {
  lessonsRead: Record<string, boolean>;
  cards: Record<string, FlashcardState>;
  exercises: Record<string, ExerciseState>;
};
