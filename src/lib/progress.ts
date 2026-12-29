import { nextFlashcardState } from "@/lib/curriculum/2bac";
import type { LearningProgress } from "@/lib/types";

const STORAGE_KEY = "fayd.progress.v1";

export function createEmptyProgress(): LearningProgress {
  return {
    lessonsRead: {},
    cards: {},
    exercises: {},
  };
}

export function createDemoSeedProgress(): LearningProgress {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 86_400_000).toISOString();
  const inThreeDays = new Date(now.getTime() + 3 * 86_400_000).toISOString();
  return {
    lessonsRead: {
      "math-limites": true,
      "pc-ondes": true,
    },
    cards: {
      "card-math-lim-1": {
        status: "mastered",
        streak: 2,
        nextReviewAt: inThreeDays,
        lastReviewedAt: yesterday,
      },
      "card-math-lim-2": {
        status: "learning",
        streak: 0,
        nextReviewAt: yesterday,
        lastReviewedAt: yesterday,
      },
    },
    exercises: {
      "ex-math-lim-1": {
        solved: true,
        attempts: 1,
        lastAttempt: "3",
        updatedAt: yesterday,
      },
    },
  };
}

export function applyLessonRead(progress: LearningProgress, chapterId: string): LearningProgress {
  return {
    ...progress,
    lessonsRead: {
      ...progress.lessonsRead,
      [chapterId]: true,
    },
  };
}

export function applyFlashcardReview(
  progress: LearningProgress,
  cardId: string,
  remembered: boolean,
): LearningProgress {
  return {
    ...progress,
    cards: {
      ...progress.cards,
      [cardId]: nextFlashcardState(progress.cards[cardId], remembered),
    },
  };
}

export function applyExerciseAttempt(
  progress: LearningProgress,
  exerciseId: string,
  isCorrect: boolean,
  attemptText?: string,
): LearningProgress {
  const prev = progress.exercises[exerciseId];
  return {
    ...progress,
    exercises: {
      ...progress.exercises,
      [exerciseId]: {
        solved: Boolean(prev?.solved || isCorrect),
        attempts: (prev?.attempts ?? 0) + 1,
        lastAttempt: attemptText ?? prev?.lastAttempt,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

export function readLocalProgress(key = STORAGE_KEY): LearningProgress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      lessonsRead: parsed.lessonsRead || {},
      cards: parsed.cards || {},
      exercises: parsed.exercises || {},
    };
  } catch {
    return null;
  }
}

export function writeLocalProgress(progress: LearningProgress, key = STORAGE_KEY): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy errors in restricted browsing contexts.
  }
}
