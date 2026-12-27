"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Atom, Calculator, Copy, Menu, Send } from "lucide-react";
import { BrandIcon, Lion } from "@/components/brand";
import type { Conversation, Message, Profile } from "@/lib/types";

type Failed = { id: string; content: string; subject: string; conversationId?: string };
export function Tutor({
  profile,
  conversations,
  initialSubject,
  initialConversation,
  initialMessages = [],
  demoMode = false,
}: {
  profile: Profile;
  conversations: Conversation[];
  initialSubject: string;
  initialConversation?: Conversation;
  initialMessages?: Message[];
  demoMode?: boolean;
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
      await new Promise((resolve) => setTimeout(resolve, 700));
      const reply =
        currentSubject === "Mathématiques"
          ? "**Réponse simulée · Mode démo**\n\nPour étudier une limite, on commence par regarder le comportement de l’expression quand $x$ s’approche de la valeur visée. Par exemple, si $f(x)=x^2$, alors $\\lim_{x \\to 2} f(x)=4$.\n\nÀ toi : quelle valeur obtiens-tu pour $x^2$ quand $x$ s’approche de $3$ ?"
          : "**Réponse simulée · Mode démo**\n\nEn physique, commence par repérer les grandeurs connues, la grandeur cherchée et leurs unités. Pour un mouvement uniforme, on peut utiliser $v=\\frac{d}{\\Delta t}$.\n\nÀ toi : si un mobile parcourt $12\\,\\text{m}$ en $3\\,\\text{s}$, quelle est sa vitesse ?";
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

  return (
    <div className="tutor-layout" dir={rtl ? "rtl" : "ltr"}>
      <aside className={`history-pane ${showHistory ? "history-open" : ""}`}>
        <Link className="history-new" href={demoMode ? "/demo" : "/tutor"}>
          <span>＋</span> Nouvelle séance
        </Link>
        <div className="history-caption">Séances récentes</div>
        {conversations.map((item) => (
          <Link
            key={item.id}
            href={demoMode ? "/demo?session=sample" : `/tutor/${item.id}`}
            className={`history-link ${item.id === conversationId ? "selected" : ""}`}
          >
            <span className="history-dot" />
            <span>{item.title}</span>
          </Link>
        ))}
        {!conversations.length && <p className="history-empty">Tes séances apparaîtront ici.</p>}
      </aside>
      <section className="tutor-main">
        <header className="tutor-context">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              className="mobile-menu history-toggle"
              onClick={() => setShowHistory((v) => !v)}
              aria-label="Afficher les séances"
            >
              <Menu size={16} />
            </button>
            <span className="context-subject">
              {subject === "Physique-Chimie" ? <Atom size={16} /> : <Calculator size={16} />}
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
          <span className="context-chapter">2BAC · {profile.track}</span>
        </header>
        <div className="message-scroll" ref={scrollRef}>
          <div className="message-stack">
            {messages.length === 0 ? (
              <div className="welcome-tutor">
                <Lion small />
                <h1>Salut {profile.display_name}, on commence par quoi ?</h1>
                <p>
                  Dis-moi ce que tu veux comprendre. On avancera tranquillement, une idée après
                  l’autre.
                </p>
                <div className="suggestions">
                  <button
                    className="suggestion"
                    onClick={() => chooseSuggestion("Je veux comprendre les limites de fonctions.")}
                  >
                    Comprendre les limites
                  </button>
                  <button
                    className="suggestion"
                    onClick={() =>
                      chooseSuggestion(
                        "Aide-moi à résoudre un exercice de mécanique, étape par étape.",
                      )
                    }
                  >
                    Un exercice de mécanique
                  </button>
                  <button
                    className="suggestion"
                    onClick={() => chooseSuggestion("Je veux réviser une notion de chimie.")}
                  >
                    Réviser la chimie
                  </button>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <article className={`msg ${message.role}`} key={message.id}>
                  <div className="avatar">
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
                        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                          {message.content}
                        </ReactMarkdown>
                      ) : (
                        <p>{message.content}</p>
                      )}
                    </div>
                    {message.role === "assistant" && (
                      <div className="msg-actions">
                        <button
                          className="copy-btn"
                          onClick={() => void navigator.clipboard?.writeText(message.content)}
                          aria-label="Copier la réponse"
                        >
                          <Copy size={12} /> Copier
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
            {busy && (
              <div className="msg assistant">
                <div className="avatar">
                  <BrandIcon className="avatar-brand-logo" alt="" />
                </div>
                <div className="msg-content">
                  <div className="msg-role">Fayd</div>
                  <div className="thinking">
                    Je réfléchis à la meilleure façon de t’expliquer{" "}
                    <span className="dots">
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
                    className="btn btn-light"
                    style={{ marginLeft: 10, padding: "6px 10px", fontSize: 12 }}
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
          <form className="composer" onSubmit={submit}>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              placeholder="Écris ta question ici…"
              aria-label="Ton message à Fayd"
              rows={1}
              maxLength={8000}
            />
            <button
              className="send-button"
              disabled={busy || !draft.trim()}
              aria-label="Envoyer le message"
            >
              <Send size={17} />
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
