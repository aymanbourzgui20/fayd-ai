import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { tutorRequestSchema } from "@/lib/validation/tutor";
import { answerWithFayd, LlmError } from "@/lib/llm/openai-compatible";

const windows = new Map<string, number[]>();
function rateLimited(userId: string) {
  const now = Date.now();
  const recent = (windows.get(userId) || []).filter((time) => now - time < 30_000);
  if (recent.length >= 5) {
    windows.set(userId, recent);
    return true;
  }
  recent.push(now);
  windows.set(userId, recent);
  return false;
}
const fail = (error: string, status: number, conversationId?: string, saved = false) =>
  NextResponse.json(
    { error, conversationId, saved },
    { status, headers: { "Cache-Control": "no-store" } },
  );

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) return fail("L’authentification n’est pas configurée.", 503);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail("Ta session a expiré. Reconnecte-toi.", 401);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail("Le message n’est pas valide.", 400);
  }
  const parsed = tutorRequestSchema.safeParse(raw);
  if (!parsed.success) return fail("Vérifie ton message et réessaie.", 400);
  const input = parsed.data;
  const { data: priorMessage } = await supabase
    .from("messages")
    .select("conversation_id,user_id,role")
    .eq("id", input.clientMessageId)
    .maybeSingle();
  if (priorMessage) {
    if (priorMessage.user_id !== user.id || priorMessage.role !== "user")
      return fail("Impossible de vérifier ce message.", 409);
    if (input.conversationId && input.conversationId !== priorMessage.conversation_id)
      return fail("Cette séance ne correspond pas au message.", 409);
    input.conversationId = priorMessage.conversation_id;
  }
  if (rateLimited(user.id))
    return fail(
      "Tu envoies les messages rapidement. Attends un peu puis réessaie.",
      429,
      input.conversationId,
    );
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name,educational_level,track,preferred_language,learning_goal")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return fail("Termine d’abord ton profil d’apprentissage.", 409);
  let conversationId = input.conversationId;
  if (conversationId) {
    const { data: owned } = await supabase
      .from("conversations")
      .select("id,subject")
      .eq("id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!owned) return fail("Cette séance est introuvable ou ne t’appartient pas.", 404);
    if (owned.subject !== input.subject)
      return fail("La matière ne correspond pas à cette séance.", 400, conversationId);
  } else {
    const title = input.content.replace(/\s+/g, " ").slice(0, 58) || "Nouvelle séance";
    const { data: created, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title, subject: input.subject, chapter: input.chapter || null })
      .select("id")
      .single();
    if (error || !created) return fail("Impossible de créer la séance. Réessaie.", 500);
    conversationId = created.id;
  }
  const { error: insertError } = await supabase.from("messages").upsert(
    {
      id: input.clientMessageId,
      conversation_id: conversationId,
      user_id: user.id,
      role: "user",
      content: input.content,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (insertError)
    return fail("Ton message n’a pas été enregistré. Réessaie.", 500, conversationId);
  const { data: savedUser } = await supabase
    .from("messages")
    .select("id,conversation_id,user_id,role,content")
    .eq("id", input.clientMessageId)
    .maybeSingle();
  if (
    !savedUser ||
    savedUser.user_id !== user.id ||
    savedUser.conversation_id !== conversationId ||
    savedUser.role !== "user"
  )
    return fail("Impossible de vérifier ce message.", 409, conversationId);
  const { data: existingReply } = await supabase
    .from("messages")
    .select("id,content")
    .eq("reply_to_message_id", input.clientMessageId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (existingReply) {
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId)
      .eq("user_id", user.id);
    return NextResponse.json(
      {
        conversationId,
        message: { id: existingReply.id, role: "assistant", content: existingReply.content },
        mock: false,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  const { data: history, error: historyError } = await supabase
    .from("messages")
    .select("role,content")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(18);
  if (historyError)
    return fail("Impossible de charger le contexte de cette séance.", 500, conversationId, true);
  try {
    const result = await answerWithFayd(
      (history || [])
        .reverse()
        .map((item) => ({ role: item.role as "user" | "assistant", content: item.content })),
      profile,
      input.subject,
      input.exerciseContext,
    );
    const assistantId = crypto.randomUUID();
    const { error: saveError } = await supabase.from("messages").insert({
      id: assistantId,
      conversation_id: conversationId,
      user_id: user.id,
      role: "assistant",
      content: result.content,
      reply_to_message_id: input.clientMessageId,
    });
    if (saveError) {
      const { data: raced } = await supabase
        .from("messages")
        .select("id,content")
        .eq("reply_to_message_id", input.clientMessageId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (raced)
        return NextResponse.json(
          {
            conversationId,
            message: { id: raced.id, role: "assistant", content: raced.content },
            mock: result.mock,
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      return fail("La réponse n’a pas pu être enregistrée. Réessaie.", 500, conversationId, true);
    }
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId)
      .eq("user_id", user.id);
    return NextResponse.json(
      {
        conversationId,
        message: { id: assistantId, role: "assistant", content: result.content },
        mock: result.mock,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const issue =
      error instanceof LlmError
        ? error
        : new LlmError("upstream", "Le service de tutorat n’a pas pu répondre.");
    const status =
      issue.kind === "config"
        ? 503
        : issue.kind === "rate"
          ? 429
          : issue.kind === "timeout"
            ? 504
            : 502;
    return fail(issue.message, status, conversationId, true);
  }
}
