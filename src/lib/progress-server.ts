import type { SupabaseClient } from "@supabase/supabase-js";
import { createEmptyProgress } from "@/lib/progress";
import type { LearningProgress } from "@/lib/types";

export async function loadServerProgress(
  supabase: SupabaseClient,
  userId: string,
): Promise<LearningProgress> {
  const progress = createEmptyProgress();
  try {
    const [lessonsRes, cardsRes, exercisesRes] = await Promise.all([
      supabase.from("lesson_progress").select("chapter_id,lesson_read").eq("user_id", userId),
      supabase
        .from("flashcard_reviews")
        .select("card_id,status,streak,next_review_at,last_reviewed_at")
        .eq("user_id", userId),
      supabase
        .from("exercise_attempts")
        .select("exercise_id,is_correct,attempt_text,created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true }),
    ]);

    if (!lessonsRes.error && lessonsRes.data) {
      for (const row of lessonsRes.data) {
        if (row.lesson_read) progress.lessonsRead[row.chapter_id] = true;
      }
    }

    if (!cardsRes.error && cardsRes.data) {
      for (const row of cardsRes.data) {
        progress.cards[row.card_id] = {
          status: row.status === "mastered" ? "mastered" : "learning",
          streak: Number(row.streak) || 0,
          nextReviewAt: row.next_review_at,
          lastReviewedAt: row.last_reviewed_at,
        };
      }
    }

    if (!exercisesRes.error && exercisesRes.data) {
      for (const row of exercisesRes.data) {
        const prev = progress.exercises[row.exercise_id];
        progress.exercises[row.exercise_id] = {
          solved: Boolean(prev?.solved || row.is_correct),
          attempts: (prev?.attempts ?? 0) + 1,
          lastAttempt: row.attempt_text ?? prev?.lastAttempt,
          updatedAt: row.created_at,
        };
      }
    }
  } catch {
    // Gracefully fall back to empty progress if optional tables are not migrated yet.
  }

  return progress;
}
