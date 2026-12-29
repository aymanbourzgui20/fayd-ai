"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, HelpCircle, Lightbulb, Send } from "lucide-react";
import { BrandIcon } from "@/components/brand";
import { MathText } from "@/components/math-text";
import { SwipeSheet } from "@/components/swipe-sheet";
import type { ChapterModule, ExerciseItem, Message, Profile } from "@/lib/types";

type AssistantMode = "hint" | "check" | "explain";

export function ExerciseTutorDrawer({
  open,
  onClose,
  profile,
  chapter,
  exercise,
  studentAttempt,
  demoMode = false,
  onOpenFullTutor,
}: {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  chapter: ChapterModule;
  exercise: ExerciseItem | null;
  studentAttempt: string;
  demoMode?: boolean;
  onOpenFullTutor?: (subject: string) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const rtl = profile.preferred_language === "ar";
  const exerciseId = exercise?.id || "";

  useEffect(() => {
    if (!open || !messages.length) return;
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });
  }, [open, messages.length]);

  async function askFayd(promptText: string, mode: AssistantMode = "hint") {
    if (!exercise || !promptText.trim() || busy) return;
    const clientMessageId = crypto.randomUUID();
    const trimmed = promptText.trim();
    setError("");
    setBusy(true);
    setMessages((prev) => [...prev, { id: clientMessageId, role: "user", content: trimmed }]);
    setDraft("");

    if (demoMode) {
      await new Promise((resolve) => setTimeout(resolve, 480));
      const hintLine = exercise.hints[0] || "Identifie d'abord les données et la relation utile.";
      let reply = "";
      if (mode === "hint") {
        reply = `**Réponse simulée · Mode démo**\n\nVoici une piste pour **${exercise.title}** :\n\n${hintLine}\n\nEssaie d'appliquer cette première étape, puis dis-moi ce que tu trouves.`;
      } else if (mode === "check") {
        reply = `**Réponse simulée · Mode démo**\n\n${studentAttempt ? `Tu as proposé : « ${studentAttempt} ». ` : ""}Vérifie bien l'étape intermédiaire :\n\n${hintLine}\n\nQuelle expression obtiens-tu juste avant la conclusion ?`;
      } else {
        reply = `**Réponse simulée · Mode démo**\n\nVoici la méthode détaillée pour **${exercise.title}** :\n\n${exercise.solution}\n\nEst-ce que chaque passage te semble clair ?`;
      }
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", content: reply },
      ]);
      setBusy(false);
      return;
    }

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          clientMessageId,
          content: trimmed,
          subject: chapter.subject,
          chapter: chapter.title,
          exerciseContext: {
            exerciseId: exercise.id,
            chapterTitle: chapter.title,
            prompt: exercise.prompt,
            studentAttempt: studentAttempt.trim() || undefined,
            mode,
          },
        }),
      });
      const data = await response.json();
      if (data.conversationId) setConversationId(data.conversationId);
      if (!response.ok) {
        setError(data.error || "Impossible d'obtenir une réponse pour le moment.");
        return;
      }
      setMessages((prev) => [...prev, data.message]);
    } catch {
      setError("Connexion interrompue. Réessaie pour continuer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SwipeSheet
      open={open && Boolean(exercise)}
      onClose={onClose}
      title={exercise ? `Aide sur : ${exercise.title}` : "Aide de Fayd"}
      subtitle={`${chapter.subject} · ${chapter.title}`}
      variant="bottom"
    >
      {exercise && (
        <div key={exerciseId} className="drawer-tutor-wrap" dir={rtl ? "rtl" : "ltr"}>
          <div className="drawer-exercise-card">
            <div className="drawer-exercise-label">Énoncé en cours</div>
            <MathText content={exercise.prompt} />
            {studentAttempt.trim() && (
              <div className="drawer-attempt-pill">
                Ta réponse actuelle : <bdi>{studentAttempt.trim()}</bdi>
              </div>
            )}
          </div>

          <div className="drawer-quick-actions" role="group" aria-label="Actions rapides avec Fayd">
            <button
              type="button"
              className="drawer-action-chip"
              disabled={busy}
              onClick={() =>
                void askFayd(
                  "Donne-moi un premier indice sans me donner la réponse finale.",
                  "hint",
                )
              }
            >
              <Lightbulb size={15} aria-hidden="true" />
              Un indice
            </button>
            <button
              type="button"
              className="drawer-action-chip"
              disabled={busy}
              onClick={() =>
                void askFayd(
                  studentAttempt.trim()
                    ? `Peux-tu vérifier ma réponse (« ${studentAttempt.trim()} ») et me dire où je bloque ?`
                    : "Aide-moi à démarrer cet exercice étape par étape.",
                  "check",
                )
              }
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              Vérifier ma démarche
            </button>
            <button
              type="button"
              className="drawer-action-chip"
              disabled={busy}
              onClick={() =>
                void askFayd("Explique-moi la correction complète étape par étape.", "explain")
              }
            >
              <HelpCircle size={15} aria-hidden="true" />
              Expliquer pas à pas
            </button>
          </div>

          <div className="drawer-messages" ref={scrollRef}>
            {messages.length === 0 ? (
              <p className="drawer-empty">
                Choisis une action rapide ci-dessus ou pose ta question précise à Fayd.
              </p>
            ) : (
              messages.map((message) => (
                <article key={message.id} className={`msg ${message.role}`}>
                  <div className="avatar" aria-hidden="true">
                    {message.role === "assistant" ? (
                      <BrandIcon className="avatar-brand-logo" alt="" />
                    ) : (
                      profile.display_name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="msg-content">
                    <div className="msg-role">
                      {message.role === "assistant" ? "Fayd" : profile.display_name}
                    </div>
                    <div className="msg-bubble">
                      {message.role === "assistant" ? (
                        <MathText content={message.content} />
                      ) : (
                        <p>{message.content}</p>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
            {busy && (
              <div className="thinking" role="status" aria-live="polite">
                Fayd prépare une piste adaptée
                <span className="dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            )}
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
          </div>

          {demoMode && (
            <div className="mode-banner">
              Mode démonstration : les réponses sont simulées, aucune IA n’est appelée.
            </div>
          )}

          <form
            className="composer drawer-composer"
            onSubmit={(event) => {
              event.preventDefault();
              void askFayd(draft, "hint");
            }}
          >
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void askFayd(draft, "hint");
                }
              }}
              placeholder="Pose une question sur cet exercice…"
              aria-label="Ta question à Fayd sur cet exercice"
              enterKeyHint="send"
              rows={1}
              maxLength={2000}
            />
            <button
              type="submit"
              className="send-button"
              disabled={busy || !draft.trim()}
              aria-label="Envoyer"
            >
              <Send size={16} className="icon-directional" aria-hidden="true" />
            </button>
          </form>

          <div className="drawer-footer-link">
            {conversationId && !demoMode ? (
              <Link href={`/tutor/${conversationId}`} transitionTypes={["nav-forward"]}>
                Ouvrir cette séance dans Mon tuteur
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            ) : onOpenFullTutor ? (
              <button
                type="button"
                className="link-inline-btn"
                onClick={() => {
                  onClose();
                  onOpenFullTutor(chapter.subject);
                }}
              >
                Continuer dans Mon tuteur
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            ) : (
              <Link
                href={`/tutor?subject=${encodeURIComponent(chapter.subject)}`}
                transitionTypes={["nav-forward"]}
              >
                Ouvrir Mon tuteur
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}
    </SwipeSheet>
  );
}
