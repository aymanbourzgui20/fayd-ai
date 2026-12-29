import { NextResponse } from "next/server";
import { z } from "zod";
import { findChapter, nextFlashcardState } from "@/lib/curriculum/2bac";
import { loadServerProgress } from "@/lib/progress-server";
import { createClient } from "@/lib/supabase/server";

const progressActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("lesson_read"),
    chapterId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("flashcard_review"),
    chapterId: z.string().trim().min(1).max(80),
    cardId: z.string().trim().min(1).max(100),
    remembered: z.boolean(),
  }),
  z.object({
    action: z.literal("exercise_attempt"),
    chapterId: z.string().trim().min(1).max(80),
    exerciseId: z.string().trim().min(1).max(100),
    isCorrect: z.boolean(),
    attemptText: z.string().trim().max(4000).optional(),
    hintsUsed: z.number().int().min(0).max(10).default(0),
  }),
]);

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Authentification non configurée." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  }
  const progress = await loadServerProgress(supabase, user.id);
  return NextResponse.json({ progress }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Authentification non configurée." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = progressActionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données de progression invalides." }, { status: 400 });
  }

  const data = parsed.data;
  const chapter = findChapter(data.chapterId);
  if (!chapter) {
    return NextResponse.json({ error: "Chapitre introuvable." }, { status: 404 });
  }

  try {
    if (data.action === "lesson_read") {
      const { error } = await supabase.from("lesson_progress").upsert(
        {
          user_id: user.id,
          chapter_id: chapter.id,
          subject: chapter.subject,
          lesson_read: true,
        },
        { onConflict: "user_id,chapter_id" },
      );
      if (error) {
        return NextResponse.json(
          { persisted: false, message: "Sauvegarde locale active." },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
      return NextResponse.json({ persisted: true }, { headers: { "Cache-Control": "no-store" } });
    }

    if (data.action === "flashcard_review") {
      const { data: existing } = await supabase
        .from("flashcard_reviews")
        .select("status,streak,next_review_at,last_reviewed_at")
        .eq("user_id", user.id)
        .eq("card_id", data.cardId)
        .maybeSingle();

      const nextState = nextFlashcardState(
        existing
          ? {
              status: existing.status === "mastered" ? "mastered" : "learning",
              streak: Number(existing.streak) || 0,
              nextReviewAt: existing.next_review_at,
              lastReviewedAt: existing.last_reviewed_at,
            }
          : undefined,
        data.remembered,
      );

      const { error } = await supabase.from("flashcard_reviews").upsert(
        {
          user_id: user.id,
          chapter_id: chapter.id,
          card_id: data.cardId,
          status: nextState.status,
          streak: nextState.streak,
          next_review_at: nextState.nextReviewAt,
          last_reviewed_at: nextState.lastReviewedAt,
        },
        { onConflict: "user_id,card_id" },
      );
      if (error) {
        return NextResponse.json(
          { persisted: false, state: nextState },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
      return NextResponse.json(
        { persisted: true, state: nextState },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const { error } = await supabase.from("exercise_attempts").insert({
      user_id: user.id,
      chapter_id: chapter.id,
      exercise_id: data.exerciseId,
      is_correct: data.isCorrect,
      attempt_text: data.attemptText || null,
      hints_used: data.hintsUsed,
    });
    if (error) {
      return NextResponse.json({ persisted: false }, { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ persisted: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ persisted: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
