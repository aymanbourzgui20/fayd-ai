"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Lock } from "lucide-react";
import { Brand, BrandIcon, Lion } from "@/components/brand";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase n’est pas configuré. Ajoute l’URL et la clé publique dans .env.local.");
      return;
    }
    setBusy(true);
    if (mode === "signup") {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, inviteCode }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Impossible de créer ton compte.");
        setBusy(false);
        return;
      }
      if (!data.hasSession) {
        setError("Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.");
        setBusy(false);
        return;
      }
      router.push("/onboarding", { transitionTypes: ["nav-forward"] });
      router.refresh();
      return;
    }
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) {
      setError(result.error.message);
      setBusy(false);
      return;
    }
    router.push("/dashboard", { transitionTypes: ["nav-forward"] });
    router.refresh();
  }

  const signup = mode === "signup";
  return (
    <div className="auth-wrap">
      <section className="auth-story">
        <Brand />
        <div className="auth-story-copy">
          <div className="auth-kicker">Apprendre avec Fayd</div>
          <h1>À chaque question, une nouvelle façon de comprendre.</h1>
          <p>
            Révises tes fiches, retiens les formules clés et avance sur des exercices guidés avec un
            tuteur adapté à ton niveau.
          </p>
          <div className="auth-points">
            <span>
              <span className="auth-check" aria-hidden="true">
                <Check size={12} />
              </span>
              À ton rythme, étape par étape
            </span>
            <span>
              <span className="auth-check" aria-hidden="true">
                <Check size={12} />
              </span>
              Programme 2BAC Sciences Physiques et Mathématiques
            </span>
          </div>
        </div>
        <div className="auth-illustration" aria-hidden="true">
          <div className="auth-illustration-ring" />
          <div className="auth-illustration-glow" />
          <Lion small />
        </div>
        <div className="auth-foot">Fayd.ai · Apprendre avec sens</div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/" transitionTypes={["nav-back"]}>
            ← Retour à l’accueil
          </Link>
          <div className="auth-card-mark">
            <BrandIcon className="auth-card-logo" alt="" eager />
          </div>
          <h2>{signup ? "Créer mon compte" : "Content de te revoir"}</h2>
          <p>
            {signup
              ? "Ton espace de travail personnel t’attend."
              : "Connecte-toi pour retrouver tes séances et tes progrès."}
          </p>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="email">Adresse e-mail</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="toi@exemple.ma"
              />
            </div>
            <div className="field">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete={signup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8 caractères minimum"
              />
              <small>Utilise au moins 8 caractères.</small>
            </div>
            {signup && (
              <div className="field">
                <label htmlFor="invite">
                  Code d’invitation <span className="field-optional">(si demandé)</span>
                </label>
                <input
                  id="invite"
                  name="inviteCode"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>
            )}
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button type="submit" className="btn btn-primary full" disabled={busy}>
              <span className="btn-label-stack">
                <span data-hidden={busy ? "true" : undefined}>
                  {signup ? "Créer mon compte" : "Se connecter"}{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
                <span data-hidden={busy ? undefined : "true"}>Un instant…</span>
              </span>
            </button>
          </form>

          <div className="auth-switch">
            {signup ? "Tu as déjà un compte ? " : "Pas encore de compte ? "}
            <Link href={signup ? "/login" : "/signup"}>
              {signup ? "Se connecter" : "Créer un compte"}
            </Link>
          </div>

          <Link className="auth-demo-link" href="/demo" transitionTypes={["nav-forward"]}>
            <span>
              <strong>Découvrir le compte démo</strong>
              <small>Explorer les exercices et le tuteur sans compte</small>
            </span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>

          <div className="auth-privacy">
            <Lock size={14} aria-hidden="true" />
            <span>Tes conversations et tes préférences restent privées.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
