import { z } from "zod";
export const tutorRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  clientMessageId: z.string().uuid(),
  content: z.string().trim().min(1).max(8000),
  subject: z.enum(["Mathématiques", "Physique-Chimie"]).default("Mathématiques"),
  chapter: z.string().trim().max(120).optional(),
});
