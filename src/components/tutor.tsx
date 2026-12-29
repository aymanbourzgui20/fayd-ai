"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Atom, Brain, Calculator, Check, Copy, Layers, Menu, Plus, Send } from "lucide-react";
import { BrandIcon, Lion } from "@/components/brand";
import { MathText } from "@/components/math-text";
import { SwipeSheet } from "@/components/swipe-sheet";
import type { Conversation, Message, Profile } from "@/lib/types";

type Failed = { id: string; content: string; subject: string; conversationId?: string };

export function Tutor({
  profile,
  conversations,
  initialSubject,
  initialConversation,
  initialMessages = [],
  demoMode = false,
  onOpenPractice,
}: {
  profile: Profile;
  conversations: Conversation[];
  initialSubject: string;
  initialConversation?: Conversation;
  initialMessages?: Message[];
  demoMode?: boolean;
  onOpenPractice?: (subject: "Mathématiques" | "Physique-Chimie") => void;
}) {
  const [subject, setSubject] = useState(initialConversation?.subject || initialSubject);
  const [conversationId, setConversationId] = useState(initialConversation?.id);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState<Failed | null>(null);
  const [mock, setMock] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const rtl = profile.preferred_language === "ar";

  async function send(content: string, existing?: Failed) {
    const text = content.trim();
    if ((!text && !existing) || busy) return;
    const id = existing?.id || crypto.randomUUID();
    const currentSubject = existing?.subject || subject;
    const previousConversation = existing?.conversationId || conversationId;
    setError("");
    setFailed(null);
    setBusy(true);
    if (!existing) setMessages((old) => [...old, { id, role: "user", content: text }]);
    setDraft("");
    requestAnimationFrame(() =>
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
    );
    if (demoMode) {
      await new Promise((resolve) => setTimeout(resolve, 550));
      const wantsExercise = /exercice|entraînement|entraîne|pratique|quiz|rappel/i.test(text);
      let reply = "";
      if (wantsExercise) {
        reply =
          currentSubject === "Mathématiques"
            ? "**Réponse simulée · Mode démo**\n\nVoici un mini-exercice d’application :\n\nSoit $f(x) = \\frac{x^2 - 4}{x - 2}$ pour $x \\neq 2$. Quelle est $\\lim_{x \\to 2} f(x)$ ?\n\nDonne-moi ta première étape (factorisation du numérateur) et on vérifie ensemble."
            : "**Réponse simulée · Mode démo**\n\nVoici un mini-exercice d’application :\n\nUn condensateur de capacité $C = 10\\,\\mu\\text{F}$ est en série avec une résistance $R = 2\\,\\text{k}\\Omega$. Calcule la constante de temps $\\tau = R \\cdot C$ en millisecondes.\n\nQuelle valeur obtiens-tu après conversion des unités ?";
      } else {
        reply =
          currentSubject === "Mathématiques"
            ? "**Réponse simulée · Mode démo**\n\nPour étudier une limite, on commence par regarder le comportement de l’expression quand $x$ s’approche de la valeur visée. Par exemple, si $f(x)=x^2$, alors $\\lim_{x \\to 2} f(x)=4$.\n\nÀ toi : quelle valeur obtiens-tu pour $x^2$ quand $x$ s’approche de $3$ ?"
            : "**Réponse simulée · Mode démo**\n\nEn physique, commence par repérer les grandeurs connues, la grandeur cherchée et leurs unités. Pour un mouvement uniforme, on peut utiliser $v=\\frac{d}{\\Delta t}$.\n\nÀ toi : si un mobile parcourt $12\\,\\text{m}$ en $3\\,\\text{s}$, quelle est sa vitesse ?";
      }
      setMessages((old) => [
        ...old,
        { id: crypto.randomUUID(), role: "assistant", content: reply },
      ]);
      setMock(true);
      setBusy(false);
      requestAnimationFrame(() =>
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
      );
      return;
    }
    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: previousConversation,
          clientMessageId: id,
          content: text || existing?.content,
          subject: currentSubject,
        }),
      });
      const data = await response.json();
      if (data.conversationId && data.conversationId !== conversationId) {
        setConversationId(data.conversationId);
        window.history.replaceState(null, "", `/tutor/${data.conversationId}`);
      }
      if (!response.ok) {
        setError(data.error || "La réponse n’a pas pu être obtenue.");
        setFailed({
          id,
          content: text || existing?.content || "",
          subject: currentSubject,
          conversationId: data.conversationId || previousConversation,
        });
        return;
      }
      setMessages((old) => [...old, data.message]);
      setMock(Boolean(data.mock));
      setFailed(null);
      requestAnimationFrame(() =>
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
      );
    } catch {
      setError("Connexion interrompue. Réessaie pour récupérer la réponse.");
      setFailed({
        id,
        content: text || existing?.content || "",
        subject: currentSubject,
        conversationId: previousConversation,
      });
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    void send(draft);
  }

  function chooseSuggestion(text: string) {
    void send(text);
  }

  async function handleCopy(message: Message) {
    await navigator.clipboard?.writeText(message.content);
    setCopiedId(message.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === message.id ? null : current));
    }, 1800);
  }

  const historyList = (
    <>
      <Link
        className="history-new"
        href={demoMode ? "/demo" : "/tutor"}
        onClick={() => setShowHistory(false)}
      >
        <Plus size={16} aria-hidden="true" /> Nouvelle séance
      </Link>
      <div className="history-caption">Séances récentes</div>
      {conversations.map((item) => (
        <Link
          key={item.id}
          href={demoMode ? "/demo?session=sample" : `/tutor/${item.id}`}
          className={`history-link ${item.id === conversationId ? "selected" : ""}`}
          onClick={() => setShowHistory(false)}
        >
          <span className="history-dot" aria-hidden="true" />
          <span>{item.title}</span>
        </Link>
      ))}
      {!conversations.length && <p className="history-empty">Tes séances apparaîtront ici.</p>}
    </>
  );

  const normalizedSubject = subject === "Physique-Chimie" ? "Physique-Chimie" : "Mathématiques";

  return (
    <div className="tutor-layout" dir={rtl ? "rtl" : "ltr"} lang={rtl ? "ar" : "fr"}>
      <aside className="history-pane" aria-label="Historique des séances">
        {historyList}
      </aside>

      <SwipeSheet
        open={showHistory}
        onClose={() => setShowHistory(false)}
        title="Séances récentes"
        subtitle={`2BAC · ${profile.track}`}
        variant="bottom"
      >
        <div className="mobile-history-list">{historyList}</div>
      </SwipeSheet>

      <section className="tutor-main">
        <header className="tutor-context">
          <div className="tutor-context-left">
            <button
              type="button"
              className="mobile-menu history-toggle"
              onClick={() => setShowHistory(true)}
              aria-label="Afficher les séances"
            >
              <Menu size={16} aria-hidden="true" />
            </button>
            <span className="context-subject">
              {subject === "Physique-Chimie" ? (
                <Atom size={16} aria-hidden="true" />
              ) : (
                <Calculator size={16} aria-hidden="true" />
              )}
              <select
                value={subject}
                onChange={(e) => {
                  if (!conversationId && !messages.length) setSubject(e.target.value);
                }}
                aria-label="Matière"
                disabled={Boolean(conversationId || messages.length)}
              >
                <option>Mathématiques</option>
                <option>Physique-Chimie</option>
              </select>
            </span>
          </div>

          <div className="tutor-context-right">
            {demoMode && onOpenPractice ? (
              <button
                type="button"
                className="context-practice-link"
                onClick={() => onOpenPractice(normalizedSubject)}
              >
                <Brain size={14} aria-hidden="true" />
                Exercices
              </button>
            ) : (
              <Link
                href={`/practice?subject=${encodeURIComponent(normalizedSubject)}`}
                className="context-practice-link"
                transitionTypes={["nav-forward"]}
              >
                <Brain size={14} aria-hidden="true" />
                Exercices
              </Link>
            )}
            <span className="context-chapter">2BAC · {profile.track}</span>
          </div>
        </header>

        <div className="message-scroll" ref={scrollRef}>
          <div className="message-stack">
            {messages.length === 0 ? (
              <div className="welcome-tutor">
                <Lion small />
                <h1>Salut {profile.display_name}, on commence par quoi ?</h1>
                <p>
                  Pose une question de cours, demande un exercice progressif ou teste ta mémoire
                  avec Fayd.
                </p>
                <div className="suggestions">
                  <button
                    type="button"
                    className="suggestion"
                    onClick={() => chooseSuggestion("Je veux comprendre les limites de fonctions.")}
                  >
                    Comprendre les limites
                  </button>
                  <button
                    type="button"
                    className="suggestion"
                    onClick={() =>
                      chooseSuggestion(
                        "Propose-moi un exercice de mécanique étape par étape pour m'entraîner.",
                      )
                    }
                  >
                    <Brain size={14} aria-hidden="true" /> M’entraîner sur un exercice
                  </button>
                  <button
                    type="button"
                    className="suggestion"
                    onClick={() =>
                      chooseSuggestion(
                        "Fais-moi un quiz rapide de 3 questions pour mémoriser l'électricité RC.",
                      )
                    }
                  >
                    <Layers size={14} aria-hidden="true" /> Quiz de mémorisation
                  </button>
                </div>
              </div>
            ) : (
              messages.map((message) => {
                const isCopied = copiedId === message.id;
                return (
                  <article className={`msg ${message.role}`} key={message.id}>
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
                      {message.role === "assistant" && (
                        <div className="msg-actions">
                          <button
                            type="button"
                            className="copy-btn"
                            onClick={() => void handleCopy(message)}
                            aria-label="Copier la réponse"
                          >
                            <span className="btn-label-stack">
                              <span data-hidden={isCopied ? "true" : undefined}>
                                <Copy size={12} aria-hidden="true" /> Copier
                              </span>
                              <span data-hidden={isCopied ? undefined : "true"}>
                                <Check size={12} aria-hidden="true" /> Copié
                              </span>
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
            {busy && (
              <div className="msg assistant" role="status" aria-live="polite">
                <div className="avatar" aria-hidden="true">
                  <BrandIcon className="avatar-brand-logo" alt="" />
                </div>
                <div className="msg-content">
                  <div className="msg-role">Fayd</div>
                  <div className="thinking">
                    Je réfléchis à la meilleure façon de t’expliquer
                    <span className="dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                </div>
              </div>
            )}
            {error && (
              <div className="form-error" role="alert">
                {error}
                {failed && (
                  <button
                    type="button"
                    className="btn btn-light retry-btn"
                    onClick={() => void send(failed.content, failed)}
                  >
                    Réessayer
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {(mock || demoMode) && (
          <div className="mode-banner">
            Mode démonstration : les réponses sont simulées, aucune IA n’est appelée.
          </div>
        )}

        <div className="composer-wrap">
          {messages.length > 0 && (
            <div className="tutor-quick-prompts" aria-label="Actions rapides">
              <button
                type="button"
                className="quick-prompt-chip"
                disabled={busy}
                onClick={() => chooseSuggestion("Donne-moi un exercice d'application similaire.")}
              >
                Donner un exercice
              </button>
              <button
                type="button"
                className="quick-prompt-chip"
                disabled={busy}
                onClick={() =>
                  chooseSuggestion("Pose-moi une question pour vérifier que j'ai bien retenu.")
                }
              >
                Vérifier ma mémoire
              </button>
            </div>
          )}
          <form className="composer" onSubmit={submit}>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              placeholder="Écris ta question ici…"
              aria-label="Ton message à Fayd"
              enterKeyHint="send"
              rows={1}
              maxLength={8000}
            />
            <button
              type="submit"
              className="send-button"
              disabled={busy || !draft.trim()}
              aria-label="Envoyer le message"
            >
              <Send size={17} className="icon-directional" aria-hidden="true" />
            </button>
          </form>
          <div className="composer-hint">
            Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne
          </div>
        </div>
      </section>
    </div>
  );
}
