"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [track, setTrack] = useState("PC");
  const [language, setLanguage] = useState("fr");
  const [goal, setGoal] = useState("");
  const [subject, setSubject] = useState("Physique-Chimie");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      router.replace("/login");
      return;
    }
    void supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.replace("/login");
    });
  }, [router]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase n’est pas configuré.");
      return;
    }
    setBusy(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/login");
      return;
    }
    const { error: saveError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        display_name: name.trim(),
        educational_level: "2BAC",
        track,
        preferred_language: language,
        learning_goal: goal.trim() || null,
      },
      { onConflict: "id" },
    );
    if (saveError) {
      setError(
        "Impossible d’enregistrer ton profil. Vérifie que les migrations Supabase sont appliquées.",
      );
      setBusy(false);
      return;
    }
    router.push(`/tutor?subject=${encodeURIComponent(subject)}`);
    router.refresh();
  }
  return (
    <AppFrame name={name || "Bienvenue"} title="Ton profil d’apprentissage" active="settings">
      <div className="page-content" dir={language === "ar" ? "rtl" : "ltr"}>
        <div style={{ maxWidth: 640 }}>
          <h1
            style={{
              fontSize: 31,
              letterSpacing: "-.05em",
              color: "var(--forest)",
              margin: "0 0 7px",
            }}
          >
            On fait connaissance ?
          </h1>
          <p style={{ color: "#727a72", margin: "0 0 25px", lineHeight: 1.6 }}>
            Quelques choix pour que Fayd adapte ses explications à toi. Tu pourras les modifier plus
            tard.
          </p>
          <form className="settings-card" onSubmit={save}>
            <div className="field">
              <label htmlFor="name">Comment tu veux qu’on t’appelle ?</label>
              <input
                id="name"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ton prénom ou pseudo"
              />
            </div>
            <div className="field">
              <label htmlFor="track">Ta filière</label>
              <select id="track" value={track} onChange={(e) => setTrack(e.target.value)}>
                <option value="PC">2BAC Sciences Physiques (PC)</option>
                <option value="SM">2BAC Sciences Mathématiques (SM)</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="language">Langue des explications</label>
              <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
                <option value="darija">Darija marocaine</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="goal">
                Ton objectif principal{" "}
                <span style={{ color: "#868d84", fontWeight: 400 }}>(facultatif)</span>
              </label>
              <input
                id="goal"
                maxLength={300}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Par exemple : mieux comprendre les fonctions"
              />
            </div>
            <div className="field">
              <label htmlFor="subject">Par quoi commencer ?</label>
              <select id="subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option>Physique-Chimie</option>
                <option>Mathématiques</option>
              </select>
            </div>
            {error && <div className="form-error">{error}</div>}
            <button className="btn btn-primary">
              {busy ? "Enregistrement…" : "Enregistrer et commencer"}
            </button>
          </form>
        </div>
      </div>
    </AppFrame>
  );
}
