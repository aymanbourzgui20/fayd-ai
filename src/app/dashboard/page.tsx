import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Atom, Calculator, Clock3, Plus } from "lucide-react";
import { AppFrame } from "@/components/app-frame";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";
export default async function DashboardPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { data: conversations }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("conversations")
      .select("id,title,subject,chapter,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(8),
  ]);
  if (!profile) redirect("/onboarding");
  const student = profile as Profile;
  const items = (conversations || []) as Conversation[];
  return (
    <AppFrame name={student.display_name} title="Mon espace">
      <div className="page-content">
        <div className="welcome">
          <div>
            <h1>Bonjour {student.display_name}.</h1>
            <p>On reprend là où tu en es, ou on explore un nouveau sujet ?</p>
          </div>
          <span className="welcome-track">
            2BAC · Sciences {student.track === "PC" ? "Physiques" : "Mathématiques"}
          </span>
        </div>
        <section className="learning-panel">
          <div>
            <h2>Une question en tête ?</h2>
            <p>Fayd t’accompagne étape par étape, à ton rythme.</p>
          </div>
          <Link href="/tutor" className="btn" style={{ background: "#d5ac61", color: "#102b25" }}>
            Commencer une séance <ArrowRight size={16} />
          </Link>
        </section>
        <div className="section-head">
          <h2>Choisir une matière</h2>
        </div>
        <div className="subject-grid">
          <Link className="subject-card" href="/tutor?subject=Math%C3%A9matiques">
            <div className="subject-mark">
              <Calculator size={21} />
            </div>
            <div>
              <strong>Mathématiques</strong>
              <span>Fonctions, suites, probabilités…</span>
            </div>
            <Plus size={16} style={{ marginLeft: "auto", color: "#89948a" }} />
          </Link>
          <Link className="subject-card" href="/tutor?subject=Physique-Chimie">
            <div className="subject-mark">
              <Atom size={21} />
            </div>
            <div>
              <strong>Physique-Chimie</strong>
              <span>Mécanique, électricité, chimie…</span>
            </div>
            <Plus size={16} style={{ marginLeft: "auto", color: "#89948a" }} />
          </Link>
        </div>
        <div className="section-head">
          <h2>Reprendre une séance</h2>
        </div>
        {items.length ? (
          <div className="conversation-list">
            {items.map((item) => (
              <Link className="conversation-item" key={item.id} href={`/tutor/${item.id}`}>
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {item.subject}
                    {item.chapter ? ` · ${item.chapter}` : ""}
                  </small>
                </div>
                <span
                  style={{
                    color: "#92988f",
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Clock3 size={13} />
                  {new Date(item.updated_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            Tes échanges avec Fayd apparaîtront ici. Lance ta première séance quand tu veux.
          </div>
        )}
      </div>
    </AppFrame>
  );
}
