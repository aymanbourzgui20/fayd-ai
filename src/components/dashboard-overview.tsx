import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Clock3,
  Layers,
  MessageSquare,
} from "lucide-react";
import {
  computeChapterStats,
  computeOverallProgress,
  getChaptersForTrack,
} from "@/lib/curriculum/2bac";
import type { Conversation, LearningProgress, Profile, Subject } from "@/lib/types";

export function DashboardOverview({
  student,
  conversations,
  progress,
  demoMode = false,
  onDemoNavigate,
}: {
  student: Profile;
  conversations: Conversation[];
  progress: LearningProgress;
  demoMode?: boolean;
  onDemoNavigate?: (target: {
    page: "learn" | "practice" | "tutor";
    subject?: Subject;
    chapterId?: string;
    mode?: "lesson" | "cards" | "practice";
    openSample?: boolean;
  }) => void;
}) {
  const chapters = getChaptersForTrack(student.track);
  const summary = computeOverallProgress(chapters, progress);
  const mathChapters = chapters.filter((c) => c.subject === "Mathématiques");
  const pcChapters = chapters.filter((c) => c.subject === "Physique-Chimie");
  const nextDueChapter =
    chapters.find((c) => computeChapterStats(c, progress).dueCards > 0) || chapters[0];

  return (
    <div className={`page-content ${demoMode ? "demo-content" : ""}`}>
      {demoMode && (
        <div className="demo-disclaimer">
          <BookOpen size={16} aria-hidden="true" />
          <span>
            <strong>Compte démo interactif.</strong> Explore les fiches, les cartes mémoire, les
            exercices et le tuteur simulé dans cette page.
          </span>
        </div>
      )}

      <div className="welcome">
        <div>
          <h1>Bonjour {student.display_name}.</h1>
          <p>Apprends une notion, mémorise l’essentiel, puis entraîne-toi avec Fayd.</p>
        </div>
        <span className="welcome-track">
          2BAC · Sciences {student.track === "PC" ? "Physiques" : "Mathématiques"}
        </span>
      </div>

      <section className="stat-grid" aria-label="Suivi de progression">
        <div className="stat-card">
          <span className="stat-label">Maîtrise globale</span>
          <strong className="stat-value tabular-nums">{summary.masteryPercent}%</strong>
          <span className="stat-meta">Programme 2BAC {student.track}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Leçons étudiées</span>
          <strong className="stat-value tabular-nums">
            {summary.lessonsRead}/{summary.totalChapters}
          </strong>
          <span className="stat-meta">Fiches de cours</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Cartes à revoir</span>
          <strong className="stat-value tabular-nums">{summary.dueCards}</strong>
          <span className="stat-meta tabular-nums">
            {summary.masteredCards}/{summary.totalCards} acquises
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Exercices validés</span>
          <strong className="stat-value tabular-nums">
            {summary.solvedExercises}/{summary.totalExercises}
          </strong>
          <span className="stat-meta">Pratique guidée</span>
        </div>
      </section>

      <section className="learning-panel">
        <div>
          <h2>
            {summary.dueCards > 0
              ? `${summary.dueCards} carte${summary.dueCards > 1 ? "s" : ""} mémoire prête${summary.dueCards > 1 ? "s" : ""} pour révision`
              : "Prêt pour une séance d’entraînement ?"}
          </h2>
          <p>
            {summary.dueCards > 0
              ? `Consolide le chapitre « ${nextDueChapter.title} » ou demande une explication à Fayd.`
              : "Enchaîne avec un exercice guidé ou discute d’une notion avec ton tuteur."}
          </p>
        </div>
        <div className="learning-panel-actions">
          {demoMode ? (
            <>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() =>
                  onDemoNavigate?.({
                    page: "tutor",
                    subject: "Mathématiques",
                  })
                }
              >
                Ouvrir une séance{" "}
                <ArrowRight size={16} className="icon-directional" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-panel-outline"
                onClick={() =>
                  onDemoNavigate?.({
                    page: "learn",
                    chapterId: nextDueChapter.id,
                    mode: summary.dueCards > 0 ? "cards" : "practice",
                  })
                }
              >
                <Layers size={16} aria-hidden="true" />
                {summary.dueCards > 0 ? "Réviser les cartes" : "S'exercer"}
              </button>
            </>
          ) : (
            <>
              <Link
                href={
                  summary.dueCards > 0
                    ? `/learn?chapter=${encodeURIComponent(nextDueChapter.id)}&mode=cards`
                    : "/practice"
                }
                className="btn btn-gold"
                transitionTypes={["nav-forward"]}
              >
                {summary.dueCards > 0 ? "Réviser maintenant" : "Faire un exercice"}
                <ArrowRight size={16} className="icon-directional" aria-hidden="true" />
              </Link>
              <Link
                href="/tutor"
                className="btn btn-panel-outline"
                transitionTypes={["nav-forward"]}
              >
                <MessageSquare size={16} aria-hidden="true" />
                Commencer une séance
              </Link>
            </>
          )}
        </div>
      </section>

      <div className="section-head">
        <h2>Choisir un mode de travail</h2>
      </div>
      <div className="subject-grid three-up">
        {demoMode ? (
          <>
            <button
              type="button"
              className="subject-card"
              onClick={() => onDemoNavigate?.({ page: "learn", mode: "lesson" })}
            >
              <div className="subject-mark">
                <BookOpen size={20} aria-hidden="true" />
              </div>
              <div>
                <strong>Apprendre</strong>
                <span>Fiches claires et formules clés</span>
              </div>
              <ArrowRight size={16} className="subject-arrow icon-directional" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="subject-card"
              onClick={() => onDemoNavigate?.({ page: "learn", mode: "cards" })}
            >
              <div className="subject-mark">
                <Layers size={20} aria-hidden="true" />
              </div>
              <div>
                <strong>Mémoriser</strong>
                <span>Cartes de rappel actif</span>
              </div>
              <ArrowRight size={16} className="subject-arrow icon-directional" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="subject-card"
              onClick={() => onDemoNavigate?.({ page: "practice", mode: "practice" })}
            >
              <div className="subject-mark">
                <Brain size={20} aria-hidden="true" />
              </div>
              <div>
                <strong>S’exercer</strong>
                <span>Exercices guidés et correction</span>
              </div>
              <ArrowRight size={16} className="subject-arrow icon-directional" aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <Link className="subject-card" href="/learn" transitionTypes={["nav-forward"]}>
              <div className="subject-mark">
                <BookOpen size={20} aria-hidden="true" />
              </div>
              <div>
                <strong>Apprendre</strong>
                <span>Fiches claires et formules clés</span>
              </div>
              <ArrowRight size={16} className="subject-arrow icon-directional" aria-hidden="true" />
            </Link>
            <Link
              className="subject-card"
              href="/learn?mode=cards"
              transitionTypes={["nav-forward"]}
            >
              <div className="subject-mark">
                <Layers size={20} aria-hidden="true" />
              </div>
              <div>
                <strong>Mémoriser</strong>
                <span>Cartes de rappel actif</span>
              </div>
              <ArrowRight size={16} className="subject-arrow icon-directional" aria-hidden="true" />
            </Link>
            <Link className="subject-card" href="/practice" transitionTypes={["nav-forward"]}>
              <div className="subject-mark">
                <Brain size={20} aria-hidden="true" />
              </div>
              <div>
                <strong>S’exercer</strong>
                <span>Exercices guidés et correction</span>
              </div>
              <ArrowRight size={16} className="subject-arrow icon-directional" aria-hidden="true" />
            </Link>
          </>
        )}
      </div>

      <div className="section-head">
        <h2>Progression par chapitre</h2>
      </div>
      <div className="mastery-columns">
        {[
          { subject: "Mathématiques" as Subject, icon: Calculator, list: mathChapters },
          { subject: "Physique-Chimie" as Subject, icon: Atom, list: pcChapters },
        ].map(({ subject, icon: Icon, list }) => (
          <div key={subject} className="mastery-group">
            <div className="mastery-group-head">
              <Icon size={17} aria-hidden="true" />
              <h3>{subject}</h3>
            </div>
            <div className="mastery-list">
              {list.map((ch) => {
                const s = computeChapterStats(ch, progress);
                if (demoMode) {
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      className="mastery-row"
                      onClick={() =>
                        onDemoNavigate?.({
                          page: "practice",
                          subject: ch.subject,
                          chapterId: ch.id,
                          mode: "practice",
                        })
                      }
                    >
                      <div className="mastery-row-top">
                        <span>{ch.title}</span>
                        <span className="tabular-nums">{s.masteryPercent}%</span>
                      </div>
                      <div className="mastery-bar" aria-hidden="true">
                        <span style={{ width: `${s.masteryPercent}%` }} />
                      </div>
                    </button>
                  );
                }
                return (
                  <Link
                    key={ch.id}
                    href={`/practice?chapter=${encodeURIComponent(ch.id)}`}
                    className="mastery-row"
                    transitionTypes={["nav-forward"]}
                  >
                    <div className="mastery-row-top">
                      <span>{ch.title}</span>
                      <span className="tabular-nums">{s.masteryPercent}%</span>
                    </div>
                    <div className="mastery-bar" aria-hidden="true">
                      <span style={{ width: `${s.masteryPercent}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="section-head">
        <h2>{demoMode ? "Une séance à découvrir" : "Reprendre une séance avec Fayd"}</h2>
      </div>
      {conversations.length ? (
        <div className="conversation-list">
          {conversations.map((item) =>
            demoMode ? (
              <button
                key={item.id}
                type="button"
                className="conversation-item demo-conversation"
                onClick={() =>
                  onDemoNavigate?.({
                    page: "tutor",
                    subject: item.subject as Subject,
                    openSample: true,
                  })
                }
              >
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.subject} · Exemple de conversation</small>
                </div>
                <span className="demo-open-label">
                  Ouvrir <ArrowRight size={14} className="icon-directional" aria-hidden="true" />
                </span>
              </button>
            ) : (
              <Link
                className="conversation-item"
                key={item.id}
                href={`/tutor/${item.id}`}
                transitionTypes={["nav-forward"]}
              >
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {item.subject}
                    {item.chapter ? ` · ${item.chapter}` : ""}
                  </small>
                </div>
                <span className="conversation-date tabular-nums">
                  <Clock3 size={13} aria-hidden="true" />
                  {new Date(item.updated_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </Link>
            ),
          )}
        </div>
      ) : (
        <div className="empty-state">
          Tes échanges avec Fayd apparaîtront ici. Lance ta première séance quand tu veux.
        </div>
      )}
    </div>
  );
}
