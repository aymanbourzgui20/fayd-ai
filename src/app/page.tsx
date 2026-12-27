import Link from "next/link";
import { ArrowRight, BookOpen, Brain, CircleCheck, FlaskConical } from "lucide-react";
import { Brand, BrandIcon, Lion } from "@/components/brand";

export default function HomePage() {
  return (
    <div className="shell">
      <nav className="landing-nav">
        <Brand />
        <div className="nav-links">
          <Link href="/login">Se connecter</Link>
          <Link className="btn btn-primary" href="/signup">
            Commencer <ArrowRight size={15} />
          </Link>
        </div>
      </nav>
      <main className="landing-main">
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span className="eyebrow-pulse" /> TON ESPACE POUR PROGRESSER
            </div>
            <h1>Comprendre, ça change tout.</h1>
            <p>
              Un tuteur qui prend le temps d’expliquer, te fait réfléchir et s’adapte à ta façon
              d’apprendre.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/signup">
                Commencer à apprendre <ArrowRight size={16} />
              </Link>
              <Link className="btn btn-quiet" href="/login">
                J’ai déjà un compte
              </Link>
            </div>
            <div className="hero-note">
              <CircleCheck size={16} />
              Pour les élèves de 2BAC PC et SM
            </div>
            <Link className="hero-demo-link" href="/demo">
              Explorer le compte démo <ArrowRight size={14} />
            </Link>
          </div>
          <div className="hero-art">
            <div className="art-orbit" />
            <div className="art-sun" />
            <Lion />
            <div className="preview">
              <div className="preview-label">
                <span
                  className="brand-mark"
                  style={{ width: 20, height: 20, borderRadius: 7, fontSize: 12 }}
                >
                  <BrandIcon className="brand-logo" alt="" />
                </span>{" "}
                Fayd · Physique-Chimie
              </div>
              <div className="preview-bubble">
                On va y aller doucement. Qu’est-ce qui te semble le plus difficile dans cette notion
                ?
              </div>
              <div className="preview-question">On réfléchit ensemble →</div>
            </div>
          </div>
        </section>
        <div className="section-rule" />
        <section className="feature-row" aria-label="Comment Fayd t’aide">
          <article className="feature">
            <div className="feature-icon">
              <Brain size={19} />
            </div>
            <h3>Une explication à la fois</h3>
            <p>Les notions complexes deviennent plus claires quand on avance pas à pas.</p>
          </article>
          <article className="feature">
            <div className="feature-icon">
              <BookOpen size={19} />
            </div>
            <h3>Tu participes</h3>
            <p>
              Fayd pose une question, écoute ta réponse et adapte la suite à ce que tu as compris.
            </p>
          </article>
          <article className="feature">
            <div className="feature-icon">
              <FlaskConical size={19} />
            </div>
            <h3>Conçu pour le bac</h3>
            <p>
              Mathématiques et physique-chimie pour les filières Sciences Physiques et Sciences
              Mathématiques.
            </p>
          </article>
        </section>
      </main>
      <footer className="footer">
        <span>© 2026 Fayd.ai</span>
        <span>
          Les données de compte et les conversations servent à personnaliser ton apprentissage.
        </span>
        <Link href="/privacy">Confidentialité</Link>
      </footer>
    </div>
  );
}
