import { z } from "zod";

export const exerciseContextSchema = z.object({
  exerciseId: z.string().trim().min(1).max(100),
  chapterTitle: z.string().trim().min(1).max(140),
  prompt: z.string().trim().min(1).max(2500),
  studentAttempt: z.string().trim().max(2500).optional(),
  mode: z.enum(["hint", "check", "explain"]).optional(),
});

export const tutorRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  clientMessageId: z.string().uuid(),
  content: z.string().trim().min(1).max(8000),
  subject: z.enum(["Mathématiques", "Physique-Chimie"]).default("Mathématiques"),
  chapter: z.string().trim().max(120).optional(),
  exerciseContext: exerciseContextSchema.optional(),
});
