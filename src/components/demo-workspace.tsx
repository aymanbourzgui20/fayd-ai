"use client";

import { startTransition, useState, ViewTransition } from "react";
import Link from "next/link";
import { BookOpen, Brain, House, LogOut, Menu, MessageSquare, Settings, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { DashboardOverview } from "@/components/dashboard-overview";
import { LearningWorkspace, type LearningMode } from "@/components/learning-workspace";
import { Tutor } from "@/components/tutor";
import { createDemoSeedProgress, readLocalProgress } from "@/lib/progress";
import type { Conversation, LearningProgress, Message, Profile, Subject } from "@/lib/types";

type DemoPageId = "dashboard" | "learn" | "practice" | "tutor" | "settings";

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
  learning_goal: "Comprendre les notions pas à pas et réussir les exercices du bac.",
};

export function DemoWorkspace({ showSample = false }: { showSample?: boolean }) {
  const [page, setPage] = useState<DemoPageId>(showSample ? "tutor" : "dashboard");
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [subject, setSubject] = useState<Subject>("Mathématiques");
  const [chapterId, setChapterId] = useState<string | undefined>(undefined);
  const [learnMode, setLearnMode] = useState<LearningMode>("lesson");
  const [sample, setSample] = useState(showSample);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState<LearningProgress>(() => {
    const saved = readLocalProgress();
    return saved ?? createDemoSeedProgress();
  });

  const demoConversations = [sampleConversation];

  function navigateTo(
    nextPage: DemoPageId,
    options?: {
      subject?: Subject;
      chapterId?: string;
      mode?: LearningMode;
      openSample?: boolean;
    },
  ) {
    startTransition(() => {
      if (options?.subject) setSubject(options.subject);
      setChapterId(options?.chapterId);
      if (options?.mode) setLearnMode(options.mode);
      setSample(Boolean(options?.openSample));
      setPage(nextPage);
      setMenuOpen(false);
    });
  }

  const pageTitle =
    page === "dashboard"
      ? "Mon espace"
      : page === "learn"
        ? "Leçons & Mémoire"
        : page === "practice"
          ? "Exercices guidés"
          : page === "tutor"
            ? "Mon tuteur"
            : "Préférences";

  return (
    <div className="app-shell demo-shell">
      {menuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="demo-sidebar-head">
          <div className="sidebar-head">
            <Brand />
            <button
              type="button"
              className="mobile-menu"
              onClick={() => setMenuOpen(false)}
              aria-label="Fermer le menu"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <span className="demo-account-tag">COMPTE DÉMO</span>
        </div>

        <div className="side-label">Mon espace</div>
        <nav aria-label="Navigation démo">
          <button
            type="button"
            className={`side-link ${page === "dashboard" ? "active" : ""}`}
            onClick={() => navigateTo("dashboard")}
          >
            <House size={17} aria-hidden="true" />
            Accueil
          </button>
          <button
            type="button"
            className={`side-link ${page === "learn" ? "active" : ""}`}
            onClick={() => navigateTo("learn", { mode: "lesson" })}
          >
            <BookOpen size={17} aria-hidden="true" />
            Leçons &amp; Mémoire
          </button>
          <button
            type="button"
            className={`side-link ${page === "practice" ? "active" : ""}`}
            onClick={() => navigateTo("practice", { mode: "practice" })}
          >
            <Brain size={17} aria-hidden="true" />
            Exercices
          </button>
          <button
            type="button"
            className={`side-link ${page === "tutor" ? "active" : ""}`}
            onClick={() => navigateTo("tutor", { openSample: false })}
          >
            <MessageSquare size={17} aria-hidden="true" />
            Mon tuteur
          </button>
        </nav>

        <div className="demo-sidebar-note">
          Explore les leçons, les cartes mémoire, les exercices et le tuteur simulé.
        </div>

        <div className="side-bottom">
          <button
            type="button"
            className={`side-link ${page === "settings" ? "active" : ""}`}
            onClick={() => navigateTo("settings")}
          >
            <Settings size={17} aria-hidden="true" />
            Préférences
          </button>
          <Link href="/" className="side-link" transitionTypes={["nav-back"]}>
            <LogOut size={17} aria-hidden="true" />
            Quitter la démo
          </Link>
        </div>
      </aside>

      <main className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="mobile-menu"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={17} aria-hidden="true" />
          </button>
          <span className="top-title">{pageTitle}</span>
          <span className="demo-top-pill">DÉMO SANS IA</span>
          <span className="profile-pill">
            {profile.display_name} · 2BAC {profile.track}
          </span>
        </header>

        <ViewTransition key={page} name="demo-view" share="auto" default="none">
          {page === "dashboard" ? (
            <DashboardOverview
              student={profile}
              conversations={demoConversations}
              progress={progress}
              demoMode
              onDemoNavigate={(target) =>
                navigateTo(target.page, {
                  subject: target.subject,
                  chapterId: target.chapterId,
                  mode: target.mode,
                  openSample: target.openSample,
                })
              }
            />
          ) : page === "learn" || page === "practice" ? (
            <LearningWorkspace
              key={`${page}-${chapterId || "default"}-${learnMode}`}
              profile={profile}
              initialProgress={progress}
              initialSubject={subject}
              initialChapterId={chapterId}
              initialMode={page === "practice" ? "practice" : learnMode}
              demoMode
              onProgressChange={setProgress}
              onOpenFullTutor={(subj) => navigateTo("tutor", { subject: subj })}
            />
          ) : page === "tutor" ? (
            <Tutor
              key={`${subject}-${sample ? "sample" : "new"}`}
              profile={profile}
              conversations={sample ? demoConversations : []}
              initialSubject={subject}
              initialConversation={sample ? sampleConversation : undefined}
              initialMessages={sample ? sampleMessages : []}
              demoMode
              onOpenPractice={(subj) => navigateTo("practice", { subject: subj, mode: "practice" })}
            />
          ) : (
            <div className="page-content demo-content">
              <div className="demo-disclaimer">
                <Settings size={16} aria-hidden="true" />
                <span>Les préférences ci-dessous sont temporaires dans ce compte démo.</span>
              </div>
              <div className="welcome">
                <div>
                  <h1>Mes préférences</h1>
                  <p>Teste les réglages qui aident Fayd à personnaliser ses explications.</p>
                </div>
              </div>
              <form
                className="settings-card"
                dir={profile.preferred_language === "ar" ? "rtl" : "ltr"}
                onSubmit={(event) => event.preventDefault()}
              >
                <h2>Profil d’apprentissage</h2>
                <p>Compte d’exemple · aucune donnée n’est enregistrée sur un serveur.</p>
                <div className="field">
                  <label htmlFor="demo-name">Nom affiché</label>
                  <input
                    id="demo-name"
                    value={profile.display_name}
                    onChange={(event) =>
                      setProfile({ ...profile, display_name: event.target.value })
                    }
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
        </ViewTransition>
      </main>

      <nav className="mobile-tabbar" aria-label="Navigation rapide démo">
        <button
          type="button"
          className={`mobile-tab ${page === "dashboard" ? "active" : ""}`}
          onClick={() => navigateTo("dashboard")}
        >
          <House size={18} aria-hidden="true" />
          <span>Accueil</span>
        </button>
        <button
          type="button"
          className={`mobile-tab ${page === "learn" ? "active" : ""}`}
          onClick={() => navigateTo("learn", { mode: "lesson" })}
        >
          <BookOpen size={18} aria-hidden="true" />
          <span>Leçons</span>
        </button>
        <button
          type="button"
          className={`mobile-tab ${page === "practice" ? "active" : ""}`}
          onClick={() => navigateTo("practice", { mode: "practice" })}
        >
          <Brain size={18} aria-hidden="true" />
          <span>Exercices</span>
        </button>
        <button
          type="button"
          className={`mobile-tab ${page === "tutor" ? "active" : ""}`}
          onClick={() => navigateTo("tutor", { openSample: false })}
        >
          <MessageSquare size={18} aria-hidden="true" />
          <span>Tuteur</span>
        </button>
      </nav>
    </div>
  );
}
