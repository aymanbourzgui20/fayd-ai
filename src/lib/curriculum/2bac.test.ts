import { describe, expect, it } from "vitest";
import {
  CURRICULUM_2BAC,
  computeChapterStats,
  computeOverallProgress,
  evaluateNumericAnswer,
  getChaptersForTrack,
  isCardDue,
  nextFlashcardState,
} from "@/lib/curriculum/2bac";
import {
  applyExerciseAttempt,
  applyFlashcardReview,
  applyLessonRead,
  createEmptyProgress,
} from "@/lib/progress";

describe("2BAC curriculum and learning progress", () => {
  it("evaluates numeric and fraction answers with comma or dot decimals", () => {
    const numericExercise = CURRICULUM_2BAC[0].exercises[1];
    expect(evaluateNumericAnswer("6", numericExercise)).toBe(true);
    expect(evaluateNumericAnswer(" 6.0 ", numericExercise)).toBe(true);
    expect(evaluateNumericAnswer("6,00", numericExercise)).toBe(true);
    expect(evaluateNumericAnswer("5", numericExercise)).toBe(false);

    const fractionExercise = {
      ...numericExercise,
      acceptedAnswers: ["0.5"],
    };
    expect(evaluateNumericAnswer("1/2", fractionExercise)).toBe(true);
    expect(evaluateNumericAnswer("0,5", fractionExercise)).toBe(true);
    expect(evaluateNumericAnswer("1/0", fractionExercise)).toBe(false);
  });

  it("schedules spaced repetition intervals when cards are remembered or forgotten", () => {
    const now = new Date("2026-12-27T12:00:00.000Z");
    const firstPass = nextFlashcardState(undefined, true, now);
    expect(firstPass.status).toBe("mastered");
    expect(firstPass.streak).toBe(1);
    expect(isCardDue(firstPass, now)).toBe(false);

    const twoDaysLater = new Date(now.getTime() + 2 * 86_400_000);
    expect(isCardDue(firstPass, twoDaysLater)).toBe(true);

    const forgot = nextFlashcardState(firstPass, false, twoDaysLater);
    expect(forgot.status).toBe("learning");
    expect(forgot.streak).toBe(0);
    expect(isCardDue(forgot, twoDaysLater)).toBe(true);
  });

  it("computes chapter and overall mastery progress accurately", () => {
    const chapters = getChaptersForTrack("PC");
    expect(chapters.length).toBeGreaterThanOrEqual(8);

    const first = chapters[0];
    let progress = createEmptyProgress();
    progress = applyLessonRead(progress, first.id);
    progress = applyFlashcardReview(progress, first.cards[0].id, true);
    progress = applyExerciseAttempt(progress, first.exercises[0].id, true, "test");

    const chapterStats = computeChapterStats(first, progress);
    expect(chapterStats.lessonRead).toBe(true);
    expect(chapterStats.masteredCards).toBe(1);
    expect(chapterStats.solvedExercises).toBe(1);
    expect(chapterStats.masteryPercent).toBeGreaterThan(0);

    const overall = computeOverallProgress(chapters, progress);
    expect(overall.lessonsRead).toBe(1);
    expect(overall.masteredCards).toBe(1);
    expect(overall.solvedExercises).toBe(1);
  });
});
