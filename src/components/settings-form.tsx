"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export function SettingsForm({ profile }: { profile: Profile }) {
  const [name, setName] = useState(profile.display_name);
  const [track, setTrack] = useState(profile.track);
  const [language, setLanguage] = useState(profile.preferred_language);
  const [goal, setGoal] = useState(profile.learning_goal || "");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const client = createClient();
    if (!client) return;
    setBusy(true);
    const { error } = await client
      .from("profiles")
      .update({
        display_name: name.trim(),
        track,
        preferred_language: language,
        learning_goal: goal.trim() || null,
      })
      .eq("id", profile.id);
    setStatus(error ? "Impossible d’enregistrer. Réessaie." : "Préférences enregistrées.");
    setBusy(false);
  }

  return (
    <form
      className="settings-card"
      dir={language === "ar" ? "rtl" : "ltr"}
      lang={language === "ar" ? "ar" : "fr"}
      onSubmit={save}
    >
      <h2>Profil d’apprentissage</h2>
      <p>Ces informations restent privées et tu peux les modifier quand tu veux.</p>
      <div className="field">
        <label htmlFor="display-name">Nom affiché</label>
        <input
          id="display-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="track">Filière</label>
        <select
          id="track"
          value={track}
          onChange={(e) => setTrack(e.target.value as Profile["track"])}
        >
          <option value="PC">2BAC Sciences Physiques (PC)</option>
          <option value="SM">2BAC Sciences Mathématiques (SM)</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="language">Langue</label>
        <select
          id="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value as Profile["preferred_language"])}
        >
          <option value="fr">Français</option>
          <option value="ar">العربية</option>
          <option value="darija">Darija marocaine</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="goal">Objectif</label>
        <textarea
          id="goal"
          rows={3}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          maxLength={300}
        />
      </div>
      <div className="settings-status-slot" aria-live="polite" role="status">
        {status && <div className="toast">{status}</div>}
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        <span className="btn-label-stack">
          <span data-hidden={busy ? "true" : undefined}>Enregistrer les préférences</span>
          <span data-hidden={busy ? undefined : "true"}>Enregistrement…</span>
        </span>
      </button>
    </form>
  );
}
