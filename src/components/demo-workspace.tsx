"use client";
import { useState } from "react";
import Link from "next/link";
import { Atom, BookOpen, House, LogOut, Settings, Sparkles, UserRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { Tutor } from "@/components/tutor";
import type { Conversation, Message, Profile } from "@/lib/types";

const sampleConversation: Conversation = {
  id: "fayd-demo-session",
  title: "Comprendre les limites de fonctions",
  subject: "Mathématiques",
  chapter: "Limites",
  updated_at: new Date().toISOString(),
};
const sampleMessages: Message[] = [
  { id: "demo-student-1", role: "user", content: "Je bloque sur les limites de fonctions." },
  {
    id: "demo-fayd-1",
    role: "assistant",
    content:
      "On va commencer par l’idée essentielle : une limite décrit vers quelle valeur $f(x)$ se rapproche quand $x$ se rapproche d’un nombre.\n\nPar exemple, pour $f(x)=x+2$, quand $x$ se rapproche de $3$, $f(x)$ se rapproche de $5$.\n\nÀ ton avis, vers quelle valeur $x^2$ se rapproche quand $x$ se rapproche de $2$ ?",
  },
];
const initialProfile: Profile = {
  id: "fayd-demo-student",
  display_name: "Salma",
  educational_level: "2BAC",
  track: "PC",
  preferred_language: "fr",
  learning_goal: "Comprendre les notions pas à pas.",
};

export function DemoWorkspace({ showSample = false }: { showSample?: boolean }) {
  const [page, setPage] = useState<"dashboard" | "tutor" | "settings">(
    showSample ? "tutor" : "dashboard",
  );
  const [profile, setProfile] = useState(initialProfile);
  const [subject, setSubject] = useState("Mathématiques");
  const [sample, setSample] = useState(showSample);
  const [menuOpen, setMenuOpen] = useState(false);
  const demoConversations = [sampleConversation];
  function start(subjectName: string) {
    setSubject(subjectName);
    setSample(false);
    setPage("tutor");
  }
  function openSample() {
    setSubject(sampleConversation.subject);
    setSample(true);
    setPage("tutor");
  }
  return (
    <div className="app-shell demo-shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="demo-sidebar-head">
          <Brand />
          <span className="demo-account-tag">
            <span /> COMPTE DÉMO
          </span>
        </div>
        <div className="side-label">Mon espace</div>
        <button
          className={`side-link ${page === "dashboard" ? "active" : ""}`}
          onClick={() => {
            setPage("dashboard");
            setMenuOpen(false);
          }}
        >
          <House size={17} />
          Accueil
        </button>
        <button
          className={`side-link ${page === "tutor" ? "active" : ""}`}
          onClick={() => {
            setSample(false);
            setPage("tutor");
            setMenuOpen(false);
          }}
        >
          <BookOpen size={17} />
          Mon tuteur
        </button>
        <button
          className={`side-link ${page === "settings" ? "active" : ""}`}
          onClick={() => {
            setPage("settings");
            setMenuOpen(false);
          }}
        >
          <Settings size={17} />
          Préférences
        </button>
        <div className="demo-sidebar-note">
          <Sparkles size={15} />
          <span>Explore les matières, le tutorat et les préférences.</span>
        </div>
        <div className="side-bottom">
          <Link href="/" className="side-link">
            <LogOut size={17} />
            Quitter la démo
          </Link>
        </div>
      </aside>
      <main className="app-main">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="Ouvrir le menu"
          >
            <UserRound size={17} />
          </button>
          <span className="top-title">
            {page === "dashboard" ? "Mon espace" : page === "tutor" ? "Mon tuteur" : "Préférences"}
          </span>
          <span className="demo-top-pill">
            <span /> DÉMO SANS IA
          </span>
          <span className="profile-pill">
            {profile.display_name} · 2BAC {profile.track}
          </span>
        </header>
        {page === "dashboard" && (
          <div className="page-content demo-content">
            <div className="demo-disclaimer">
              <Sparkles size={16} />
              <span>
                <strong>Tu explores le compte démo.</strong> Les informations et réponses sont
                simulées et restent dans cette page.
              </span>
            </div>
            <div className="welcome">
              <div>
                <h1>Bonjour {profile.display_name}.</h1>
                <p>On reprend une séance ou on choisit un nouveau sujet ?</p>
              </div>
              <span className="welcome-track">
                2BAC · Sciences {profile.track === "PC" ? "Physiques" : "Mathématiques"}
              </span>
            </div>
            <section className="learning-panel">
              <div>
                <h2>Prête à explorer ?</h2>
                <p>Essaie le tutorat interactif, sans connecter de compte.</p>
              </div>
              <button className="btn" onClick={() => start("Mathématiques")}>
                Ouvrir une séance <BookOpen size={16} />
              </button>
            </section>
            <div className="section-head">
              <h2>Choisir une matière</h2>
            </div>
            <div className="subject-grid">
              <button className="subject-card" onClick={() => start("Mathématiques")}>
                <div className="subject-mark">
                  <span style={{ fontSize: 21, fontWeight: 700 }}>x²</span>
                </div>
                <div>
                  <strong>Mathématiques</strong>
                  <span>Essaie une question de maths</span>
                </div>
                <span className="demo-card-arrow">↗</span>
              </button>
              <button className="subject-card" onClick={() => start("Physique-Chimie")}>
                <div className="subject-mark">
                  <Atom size={21} />
                </div>
                <div>
                  <strong>Physique-Chimie</strong>
                  <span>Explore un exemple de physique</span>
                </div>
                <span className="demo-card-arrow">↗</span>
              </button>
            </div>
            <div className="section-head">
              <h2>Une séance à découvrir</h2>
            </div>
            <button className="conversation-item demo-conversation" onClick={openSample}>
              <div>
                <strong>{sampleConversation.title}</strong>
                <small>Mathématiques · Exemple de conversation</small>
              </div>
              <span className="demo-open-label">
                Ouvrir <span>→</span>
              </span>
            </button>
          </div>
        )}
        {page === "tutor" && (
          <Tutor
            key={`${subject}-${sample ? "sample" : "new"}`}
            profile={profile}
            conversations={sample ? demoConversations : []}
            initialSubject={subject}
            initialConversation={sample ? sampleConversation : undefined}
            initialMessages={sample ? sampleMessages : []}
            demoMode
          />
        )}
        {page === "settings" && (
          <div className="page-content demo-content">
            <div className="demo-disclaimer">
              <Sparkles size={16} />
              <span>Les préférences ci-dessous sont temporaires dans ce compte démo.</span>
            </div>
            <div className="welcome">
              <div>
                <h1>Mes préférences</h1>
                <p>Teste les réglages qui aident Fayd à personnaliser ses explications.</p>
              </div>
            </div>
            <form className="settings-card" onSubmit={(event) => event.preventDefault()}>
              <h2>Profil d’apprentissage</h2>
              <p>Compte d’exemple · aucune donnée n’est enregistrée.</p>
              <div className="field">
                <label htmlFor="demo-name">Nom affiché</label>
                <input
                  id="demo-name"
                  value={profile.display_name}
                  onChange={(event) => setProfile({ ...profile, display_name: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="demo-track">Filière</label>
                <select
                  id="demo-track"
                  value={profile.track}
                  onChange={(event) =>
                    setProfile({ ...profile, track: event.target.value as Profile["track"] })
                  }
                >
                  <option value="PC">2BAC Sciences Physiques (PC)</option>
                  <option value="SM">2BAC Sciences Mathématiques (SM)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="demo-language">Langue des explications</label>
                <select
                  id="demo-language"
                  value={profile.preferred_language}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      preferred_language: event.target.value as Profile["preferred_language"],
                    })
                  }
                >
                  <option value="fr">Français</option>
                  <option value="ar">العربية</option>
                  <option value="darija">Darija marocaine</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="demo-goal">Objectif d’apprentissage</label>
                <textarea
                  id="demo-goal"
                  rows={3}
                  value={profile.learning_goal || ""}
                  onChange={(event) =>
                    setProfile({ ...profile, learning_goal: event.target.value })
                  }
                />
              </div>
              <div className="toast" role="status">
                Les modifications sont visibles dans la démo seulement.
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
