import Link from "next/link";
import { ArrowRight, BookOpen, Brain, CircleCheck, Layers } from "lucide-react";
import { Brand, BrandIcon, Lion } from "@/components/brand";
import { DirectionalTransition } from "@/components/view-transition-shell";

export default function HomePage() {
  return (
    <DirectionalTransition>
      <div className="shell">
        <nav className="landing-nav">
          <Brand />
          <div className="nav-links">
            <Link href="/login" transitionTypes={["nav-forward"]}>
              Se connecter
            </Link>
            <Link className="btn btn-primary" href="/signup" transitionTypes={["nav-forward"]}>
              Commencer <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </nav>

        <main className="landing-main">
          <section className="hero">
            <div className="hero-copy">
              <div className="hero-eyebrow">
                Programme 2BAC · Sciences Physiques et Mathématiques
              </div>
              <h1>Comprendre, ça change tout.</h1>
              <p>
                Apprends chaque chapitre avec des fiches claires, retiens les formules par rappel
                actif et entraîne-toi sur des exercices guidés avec Fayd.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href="/signup" transitionTypes={["nav-forward"]}>
                  Commencer à apprendre <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link className="btn btn-quiet" href="/login" transitionTypes={["nav-forward"]}>
                  J’ai déjà un compte
                </Link>
              </div>
              <div className="hero-note">
                <CircleCheck size={16} aria-hidden="true" />
                Mathématiques et Physique-Chimie en français, arabe ou darija
              </div>
              <Link className="hero-demo-link" href="/demo" transitionTypes={["nav-forward"]}>
                Explorer le compte démo <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="hero-art">
              <div className="art-orbit" aria-hidden="true" />
              <div className="art-sun" aria-hidden="true" />
              <Lion />
              <div className="preview">
                <div className="preview-label">
                  <span className="brand-mark preview-brand-mark">
                    <BrandIcon className="brand-logo" alt="" eager />
                  </span>
                  <span>Fayd · Physique-Chimie</span>
                </div>
                <div className="preview-bubble">
                  On va y aller doucement. Quelle grandeur cherches-tu à exprimer en premier dans ce
                  circuit RC ?
                </div>
                <div className="preview-question">Indice 1 sur 2 · Vérifier ma démarche</div>
              </div>
            </div>
          </section>

          <div className="section-rule" />

          <section className="feature-row" aria-label="Comment Fayd t’aide">
            <article className="feature">
              <div className="feature-icon" aria-hidden="true">
                <BookOpen size={18} />
              </div>
              <h3>Apprendre pas à pas</h3>
              <p>
                Des fiches structurées avec les formules exactes et les pièges fréquents du bac.
              </p>
            </article>
            <article className="feature">
              <div className="feature-icon" aria-hidden="true">
                <Layers size={18} />
              </div>
              <h3>Mémoriser durablement</h3>
              <p>
                Des cartes de rappel actif pour retenir théorèmes, unités et définitions sans
                bachotage.
              </p>
            </article>
            <article className="feature">
              <div className="feature-icon" aria-hidden="true">
                <Brain size={18} />
              </div>
              <h3>Pratiquer avec un tuteur</h3>
              <p>
                Des exercices corrigés avec indices progressifs et l’aide de Fayd sur ta tentative.
              </p>
            </article>
          </section>
        </main>

        <footer className="footer">
          <span>© 2026 Fayd.ai</span>
          <span>
            Les données de compte et les conversations servent à personnaliser ton apprentissage.
          </span>
          <Link href="/privacy" transitionTypes={["nav-forward"]}>
            Confidentialité
          </Link>
        </footer>
      </div>
    </DirectionalTransition>
  );
}
