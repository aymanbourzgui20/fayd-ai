"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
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
      router.push("/onboarding");
      router.refresh();
      return;
    }
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) {
      setError(result.error.message);
      setBusy(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }
  const signup = mode === "signup";
  return (
    <div className="auth-wrap">
      <section className="auth-story">
        <Brand />
        <div className="auth-story-copy">
          <div className="auth-kicker">
            <span className="eyebrow-pulse" /> APPRENDRE AVEC FAYD
          </div>
          <h1>À chaque question, une nouvelle façon de comprendre.</h1>
          <p>
            Pose tes questions librement. Fayd t’aide à avancer avec des explications claires et des
            étapes à ta portée.
          </p>
          <div className="auth-points">
            <span>
              <span className="auth-check">✓</span> À ton rythme, sans jugement
            </span>
            <span>
              <span className="auth-check">✓</span> Pensé pour le bac marocain
            </span>
          </div>
        </div>
        <div className="auth-illustration">
          <div className="auth-illustration-ring" />
          <div className="auth-illustration-glow" />
          <span className="auth-spark spark-one">✦</span>
          <span className="auth-spark spark-two">✧</span>
          <Lion small />
        </div>
        <div className="auth-foot">
          Fayd.ai <span>·</span> Apprendre avec sens
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/">
            ← Retour à l’accueil
          </Link>
          <div className="auth-card-mark">
            <BrandIcon className="auth-card-logo" alt="" />
          </div>
          <h2>{signup ? "Créer mon compte" : "Content de te revoir"}</h2>
          <p>
            {signup
              ? "Ton espace de travail personnel t’attend."
              : "Connecte-toi pour retrouver tes séances."}
          </p>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="email">Adresse e-mail</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="toi@exemple.ma"
              />
            </div>
            <div className="field">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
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
                  Code d’invitation{" "}
                  <span style={{ color: "#868d84", fontWeight: 400 }}>(si demandé)</span>
                </label>
                <input
                  id="invite"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  autoComplete="off"
                />
              </div>
            )}
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button className="btn btn-primary full" disabled={busy}>
              {busy ? "Un instant…" : signup ? "Créer mon compte" : "Se connecter"}
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="auth-switch">
            {signup ? "Tu as déjà un compte ? " : "Pas encore de compte ? "}
            <Link href={signup ? "/login" : "/signup"}>
              {signup ? "Se connecter" : "Créer un compte"}
            </Link>
          </div>
          <Link className="auth-demo-link" href="/demo">
            <span className="demo-link-icon">✦</span>
            <span>
              <strong>Découvrir le compte démo</strong>
              <small>Explorer l’espace sans créer de compte</small>
            </span>
            <ArrowRight size={15} />
          </Link>
          <div className="auth-privacy">
            <span>⌑</span> Tes conversations et tes préférences restent privées.
          </div>
        </div>
      </section>
    </div>
  );
}
