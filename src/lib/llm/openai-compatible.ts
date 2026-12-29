import OpenAI, { APIConnectionTimeoutError, APIError } from "openai";
import type { ExerciseContext } from "@/lib/types";
import { FAYD_SYSTEM_PROMPT } from "@/prompts/fayd-system-prompt";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export class LlmError extends Error {
  constructor(
    public kind: "config" | "timeout" | "rate" | "upstream",
    message: string,
  ) {
    super(message);
  }
}

export async function answerWithFayd(
  history: ChatTurn[],
  profile: {
    display_name: string;
    educational_level: string;
    track: string;
    preferred_language: string;
    learning_goal: string | null;
  },
  subject: string,
  exerciseContext?: ExerciseContext,
) {
  if (process.env.LLM_MOCK_MODE === "true") {
    const contextHint = exerciseContext
      ? `\n\nSur l'exercice **${exerciseContext.chapterTitle}**${exerciseContext.studentAttempt ? ` (ta tentative : « ${exerciseContext.studentAttempt} »)` : ""}, identifions d'abord les données connues et la relation clé.`
      : "";
    return {
      content: `Mode de démonstration : je n’ai pas appelé de modèle IA.\n\nPour travailler ${subject}, commençons par ton idée de départ : qu’est-ce que tu sais déjà sur cette notion ?${contextHint}`,
      mock: true,
    };
  }

  const base = process.env.LLM_BASE_URL?.trim();
  const apiKey = process.env.LLM_API_KEY?.trim();
  const model = process.env.LLM_MODEL?.trim();
  if (!base || !apiKey || !model)
    throw new LlmError("config", "Le service de tutorat n’est pas encore configuré.");

  const configuredTimeout = Number(process.env.LLM_TIMEOUT_MS || 60000);
  const timeout = Number.isFinite(configuredTimeout)
    ? Math.min(Math.max(configuredTimeout, 1000), 120000)
    : 60000;
  const configuredMaxTokens = Number(process.env.LLM_MAX_OUTPUT_TOKENS || 2000);
  const maxTokens = Number.isFinite(configuredMaxTokens)
    ? Math.min(Math.max(Math.floor(configuredMaxTokens), 1), 8000)
    : 2000;

  const lang =
    ({ fr: "French", ar: "Arabic", darija: "Moroccan Darija" } as Record<string, string>)[
      profile.preferred_language
    ] || "French";

  const profileContext = `Student context: first name/display name ${profile.display_name}; level ${profile.educational_level}; track ${profile.track}; learning goal ${profile.learning_goal || "not specified"}; preferred response language ${lang}; subject ${subject}.`;

  const exercisePromptBlock = exerciseContext
    ? `\n\nExercise context:\n- Chapter: ${exerciseContext.chapterTitle}\n- Mode: ${exerciseContext.mode || "hint"}\n- Exercise statement: ${exerciseContext.prompt}\n- Student attempt: ${exerciseContext.studentAttempt || "none submitted yet"}`
    : "";

  try {
    const client = new OpenAI({
      apiKey,
      baseURL: base.replace(/\/+$/, ""),
      timeout,
      maxRetries: 0,
    });
    const response = await client.chat.completions.create({
      model,
      max_tokens: maxTokens,
      messages: [
        {
          role: "system",
          content: `${FAYD_SYSTEM_PROMPT}\n\n${profileContext}${exercisePromptBlock}`,
        },
        ...history,
      ],
    });
    const content = response.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim())
      throw new LlmError(
        "upstream",
        "La réponse reçue était vide ou illisible. Tu peux réessayer.",
      );
    return { content: content.trim(), mock: false };
  } catch (error) {
    if (error instanceof LlmError) throw error;
    if (error instanceof APIConnectionTimeoutError)
      throw new LlmError("timeout", "La réponse prend trop de temps. Réessaie.");
    if (error instanceof APIError && error.status === 429)
      throw new LlmError("rate", "Le service reçoit trop de demandes. Réessaie dans un instant.");
    throw new LlmError(
      "upstream",
      "Connexion au service de tutorat impossible. Vérifie ta connexion puis réessaie.",
    );
  }
}
