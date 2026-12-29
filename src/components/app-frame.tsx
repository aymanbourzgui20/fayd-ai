"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Brain, House, LogOut, Menu, MessageSquare, Settings, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { createClient } from "@/lib/supabase/client";

export type AppSection = "dashboard" | "learn" | "practice" | "tutor" | "settings";

export function AppFrame({
  children,
  name,
  title,
  active = "dashboard",
}: {
  children: React.ReactNode;
  name: string;
  title: string;
  active?: AppSection;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function logout() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/", { transitionTypes: ["nav-back"] });
    router.refresh();
  }

  return (
    <div className="app-shell">
      {open && (
        <div className="sidebar-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
      )}
      <aside
        className={`sidebar ${open ? "open" : ""}`}
        style={{ viewTransitionName: "site-sidebar" }}
      >
        <div className="sidebar-head">
          <Brand />
          <button
            type="button"
            className="mobile-menu"
            onClick={() => setOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="side-label">Mon espace</div>
        <nav aria-label="Navigation principale">
          <Link
            onClick={() => setOpen(false)}
            className={`side-link ${active === "dashboard" ? "active" : ""}`}
            href="/dashboard"
            transitionTypes={active === "dashboard" ? undefined : ["nav-back"]}
          >
            <House size={17} aria-hidden="true" />
            Accueil
          </Link>
          <Link
            onClick={() => setOpen(false)}
            className={`side-link ${active === "learn" ? "active" : ""}`}
            href="/learn"
            transitionTypes={active === "learn" ? undefined : ["nav-forward"]}
          >
            <BookOpen size={17} aria-hidden="true" />
            Leçons &amp; Mémoire
          </Link>
          <Link
            onClick={() => setOpen(false)}
            className={`side-link ${active === "practice" ? "active" : ""}`}
            href="/practice"
            transitionTypes={active === "practice" ? undefined : ["nav-forward"]}
          >
            <Brain size={17} aria-hidden="true" />
            Exercices
          </Link>
          <Link
            onClick={() => setOpen(false)}
            className={`side-link ${active === "tutor" ? "active" : ""}`}
            href="/tutor"
            transitionTypes={active === "tutor" ? undefined : ["nav-forward"]}
          >
            <MessageSquare size={17} aria-hidden="true" />
            Mon tuteur
          </Link>
        </nav>

        <div className="side-bottom">
          <Link
            onClick={() => setOpen(false)}
            className={`side-link ${active === "settings" ? "active" : ""}`}
            href="/settings"
            transitionTypes={active === "settings" ? undefined : ["nav-forward"]}
          >
            <Settings size={17} aria-hidden="true" />
            Préférences
          </Link>
          <button type="button" className="side-link side-logout" onClick={logout}>
            <LogOut size={17} aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="app-main">
        <header className="topbar" style={{ viewTransitionName: "site-topbar" }}>
          <button
            type="button"
            className="mobile-menu"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
          <span className="top-title">{title}</span>
          <span className="profile-pill">{name || "Mon espace"}</span>
        </header>
        {children}
      </main>

      <nav
        className="mobile-tabbar"
        aria-label="Navigation rapide mobile"
        style={{ viewTransitionName: "site-tabbar" }}
      >
        <Link
          href="/dashboard"
          className={`mobile-tab ${active === "dashboard" ? "active" : ""}`}
          transitionTypes={active === "dashboard" ? undefined : ["nav-back"]}
        >
          <House size={18} aria-hidden="true" />
          <span>Accueil</span>
        </Link>
        <Link
          href="/learn"
          className={`mobile-tab ${active === "learn" ? "active" : ""}`}
          transitionTypes={active === "learn" ? undefined : ["nav-forward"]}
        >
          <BookOpen size={18} aria-hidden="true" />
          <span>Leçons</span>
        </Link>
        <Link
          href="/practice"
          className={`mobile-tab ${active === "practice" ? "active" : ""}`}
          transitionTypes={active === "practice" ? undefined : ["nav-forward"]}
        >
          <Brain size={18} aria-hidden="true" />
          <span>Exercices</span>
        </Link>
        <Link
          href="/tutor"
          className={`mobile-tab ${active === "tutor" ? "active" : ""}`}
          transitionTypes={active === "tutor" ? undefined : ["nav-forward"]}
        >
          <MessageSquare size={18} aria-hidden="true" />
          <span>Tuteur</span>
        </Link>
      </nav>
    </div>
  );
}
