"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, House, LogOut, Menu, Settings, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { createClient } from "@/lib/supabase/client";

export function AppFrame({
  children,
  name,
  title,
  active = "dashboard",
}: {
  children: React.ReactNode;
  name: string;
  title: string;
  active?: string;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  async function logout() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand />
          <button
            className="mobile-menu"
            onClick={() => setOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={17} />
          </button>
        </div>
        <div className="side-label">Mon espace</div>
        <Link
          onClick={() => setOpen(false)}
          className={`side-link ${active === "dashboard" ? "active" : ""}`}
          href="/dashboard"
        >
          <House size={17} />
          Accueil
        </Link>
        <Link
          onClick={() => setOpen(false)}
          className={`side-link ${active === "tutor" ? "active" : ""}`}
          href="/tutor"
        >
          <BookOpen size={17} />
          Mon tuteur
        </Link>
        <div className="side-bottom">
          <Link
            onClick={() => setOpen(false)}
            className={`side-link ${active === "settings" ? "active" : ""}`}
            href="/settings"
          >
            <Settings size={17} />
            Préférences
          </Link>
          <button
            className="side-link"
            onClick={logout}
            style={{ width: "100%", border: 0, background: "transparent", textAlign: "left" }}
          >
            <LogOut size={17} />
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="app-main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Ouvrir le menu">
            <Menu size={18} />
          </button>
          <span className="top-title">{title}</span>
          <span className="profile-pill">{name || "Mon espace"}</span>
        </header>
        {children}
      </main>
    </div>
  );
}
