"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Layers,
  Lightbulb,
  Menu,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { ExerciseTutorDrawer } from "@/components/exercise-tutor-drawer";
import { MathText } from "@/components/math-text";
import { SwipeSheet } from "@/components/swipe-sheet";
import {
  computeChapterStats,
  evaluateNumericAnswer,
  getChaptersForTrack,
  isCardDue,
} from "@/lib/curriculum/2bac";
import {
  applyExerciseAttempt,
  applyFlashcardReview,
  applyLessonRead,
  readLocalProgress,
  writeLocalProgress,
} from "@/lib/progress";
import type { ChapterModule, ExerciseItem, LearningProgress, Profile, Subject } from "@/lib/types";

export type LearningMode = "lesson" | "cards" | "practice";

export function LearningWorkspace({
  profile,
  initialProgress,
  initialSubject,
  initialChapterId,
  initialMode = "lesson",
  demoMode = false,
  onProgressChange,
  onOpenFullTutor,
}: {
  profile: Profile;
  initialProgress: LearningProgress;
  initialSubject?: Subject;
  initialChapterId?: string;
  initialMode?: LearningMode;
  demoMode?: boolean;
  onProgressChange?: (next: LearningProgress) => void;
  onOpenFullTutor?: (subject: Subject) => void;
}) {
  const availableChapters = useMemo(() => getChaptersForTrack(profile.track), [profile.track]);

  const defaultChapter = useMemo(() => {
    if (initialChapterId) {
      const matched = availableChapters.find((c) => c.id === initialChapterId);
      if (matched) return matched;
    }
    if (initialSubject) {
      const bySubject = availableChapters.find((c) => c.subject === initialSubject);
      if (bySubject) return bySubject;
    }
    return availableChapters[0];
  }, [availableChapters, initialChapterId, initialSubject]);

  const [subjectFilter, setSubjectFilter] = useState<"all" | Subject>(initialSubject || "all");
  const [chapterId, setChapterId] = useState<string>(defaultChapter.id);
  const [mode, setMode] = useState<LearningMode>(initialMode);
  const [progress, setProgress] = useState<LearningProgress>(() => {
    if (demoMode) {
      const local = readLocalProgress();
      if (local) return local;
    }
    return initialProgress;
  });
  const [chapterSheetOpen, setChapterSheetOpen] = useState(false);

  // Active flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [showAllCards, setShowAllCards] = useState(false);
  const cardDragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startTime: number;
    offsetX: number;
  }>({ pointerId: null, startX: 0, startTime: 0, offsetX: 0 });
  const cardSurfaceRef = useRef<HTMLDivElement>(null);

  // Exercise interaction state keyed by exercise ID
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [guidedInputs, setGuidedInputs] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});

  // Integrated Fayd tutor drawer for any exercise
  const [tutorExercise, setTutorExercise] = useState<ExerciseItem | null>(null);

  const visibleChapters = useMemo(
    () =>
      subjectFilter === "all"
        ? availableChapters
        : availableChapters.filter((c) => c.subject === subjectFilter),
    [availableChapters, subjectFilter],
  );

  const activeChapter: ChapterModule =
    availableChapters.find((c) => c.id === chapterId) || availableChapters[0];


  const commitProgress = useCallback(
    (next: LearningProgress) => {
      setProgress(next);
      onProgressChange?.(next);
      writeLocalProgress(next);
    },
    [onProgressChange],
  );

  async function syncServerProgress(payload: Record<string, unknown>) {
    if (demoMode) return;
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Local optimistic progress already saved; network retry can happen on next interaction.
    }
  }

  function selectChapter(nextChapter: ChapterModule) {
    setChapterId(nextChapter.id);
    setCardIndex(0);
    setCardFlipped(false);
    setShowAllCards(false);
    setChapterSheetOpen(false);
  }

  function handleMarkLessonRead() {
    const next = applyLessonRead(progress, activeChapter.id);
    commitProgress(next);
    void syncServerProgress({ action: "lesson_read", chapterId: activeChapter.id });
  }

  // Cards logic (due cards first unless user toggles "Tout revoir")
  const activeDeck = useMemo(() => {
    const due = activeChapter.cards.filter((card) => isCardDue(progress.cards[card.id]));
    if (showAllCards || due.length === 0) return activeChapter.cards;
    return due;
  }, [activeChapter.cards, progress.cards, showAllCards]);

  const dueCount = useMemo(
    () => activeChapter.cards.filter((card) => isCardDue(progress.cards[card.id])).length,
    [activeChapter.cards, progress.cards],
  );

  const safeCardIndex = activeDeck.length > 0 ? cardIndex % activeDeck.length : 0;
  const currentCard = activeDeck[safeCardIndex];

  const handleReviewCard = useCallback(
    (remembered: boolean) => {
      if (!currentCard) return;
      const next = applyFlashcardReview(progress, currentCard.id, remembered);
      commitProgress(next);
      void syncServerProgress({
        action: "flashcard_review",
        chapterId: activeChapter.id,
        cardId: currentCard.id,
        remembered,
      });
      setCardFlipped(false);
      setCardIndex((prev) => (activeDeck.length > 1 ? (prev + 1) % activeDeck.length : 0));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeChapter.id, activeDeck.length, commitProgress, currentCard, demoMode, progress],
  );

  // Keyboard shortcuts inside Mémoriser mode
  useEffect(() => {
    if (mode !== "cards" || !currentCard) return;
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.code === "Space") {
        event.preventDefault();
        setCardFlipped((v) => !v);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleReviewCard(true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleReviewCard(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, currentCard, handleReviewCard]);

  function onCardPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (cardDragRef.current.pointerId !== null) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if ((event.target as HTMLElement).closest("button")) return;

    cardDragRef.current.pointerId = event.pointerId;
    cardDragRef.current.startX = event.clientX;
    cardDragRef.current.startTime = performance.now();
    cardDragRef.current.offsetX = 0;

    if (cardSurfaceRef.current) {
      cardSurfaceRef.current.style.transition = "none";
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onCardPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (cardDragRef.current.pointerId !== event.pointerId) return;
    const rawDx = event.clientX - cardDragRef.current.startX;
    // Elastic damping past 140px
    const dx =
      Math.abs(rawDx) > 140
        ? Math.sign(rawDx) * (140 + Math.pow(Math.abs(rawDx) - 140, 0.7))
        : rawDx;
    cardDragRef.current.offsetX = dx;
    if (cardSurfaceRef.current) {
      cardSurfaceRef.current.style.transform = `translateX(${dx}px) rotate(${dx * 0.025}deg)`;
    }
  }

  function onCardPointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    if (cardDragRef.current.pointerId !== event.pointerId) return;
    const elapsed = Math.max(1, performance.now() - cardDragRef.current.startTime);
    const dx = cardDragRef.current.offsetX;
    const velocity = Math.abs(dx) / elapsed;
    cardDragRef.current.pointerId = null;
    cardDragRef.current.offsetX = 0;

    if (cardSurfaceRef.current) {
      cardSurfaceRef.current.style.transition = "transform var(--duration-ui) var(--ease-out)";
      cardSurfaceRef.current.style.transform = "";
    }

    if (Math.abs(dx) >= 95 || (velocity >= 0.45 && Math.abs(dx) >= 36)) {
      handleReviewCard(dx > 0);
    }
  }

  function handleCheckExercise(exercise: ExerciseItem) {
    const hintsUsed = revealedHints[exercise.id] || 0;
    if (exercise.kind === "mcq") {
      const choice = selectedOptions[exercise.id];
      if (choice === undefined) {
        setFeedback((prev) => ({
          ...prev,
          [exercise.id]: { ok: false, text: "Sélectionne d'abord une réponse." },
        }));
        return;
      }
      const isCorrect = choice === exercise.correctOptionIndex;
      const next = applyExerciseAttempt(progress, exercise.id, isCorrect, String(choice));
      commitProgress(next);
      void syncServerProgress({
        action: "exercise_attempt",
        chapterId: activeChapter.id,
        exerciseId: exercise.id,
        isCorrect,
        attemptText: exercise.options?.[choice],
        hintsUsed,
      });
      setFeedback((prev) => ({
        ...prev,
        [exercise.id]: isCorrect
          ? { ok: true, text: "Exact ! Passe à la justification pour consolider." }
          : {
              ok: false,
              text: "Ce n'est pas encore ça. Consulte un indice ou demande une piste à Fayd.",
            },
      }));
      return;
    }

    if (exercise.kind === "numeric") {
      const raw = numericInputs[exercise.id] || "";
      if (!raw.trim()) {
        setFeedback((prev) => ({
          ...prev,
          [exercise.id]: { ok: false, text: "Écris ta valeur numérique avant de vérifier." },
        }));
        return;
      }
      const isCorrect = evaluateNumericAnswer(raw, exercise);
      const next = applyExerciseAttempt(progress, exercise.id, isCorrect, raw.trim());
      commitProgress(next);
      void syncServerProgress({
        action: "exercise_attempt",
        chapterId: activeChapter.id,
        exerciseId: exercise.id,
        isCorrect,
        attemptText: raw.trim(),
        hintsUsed,
      });
      setFeedback((prev) => ({
        ...prev,
        [exercise.id]: isCorrect
          ? { ok: true, text: "Bravo, la valeur est juste !" }
          : {
              ok: false,
              text: "Vérifie les conversions d'unités ou les étapes du calcul.",
            },
      }));
      return;
    }

    // Guided exercise
    const text = guidedInputs[exercise.id] || "";
    if (!text.trim()) {
      setFeedback((prev) => ({
        ...prev,
        [exercise.id]: {
          ok: false,
          text: "Rédige quelques lignes de ta démarche ou clique sur « Aide de Fayd ».",
        },
      }));
      return;
    }
    const next = applyExerciseAttempt(progress, exercise.id, true, text.trim());
    commitProgress(next);
    void syncServerProgress({
      action: "exercise_attempt",
      chapterId: activeChapter.id,
      exerciseId: exercise.id,
      isCorrect: true,
      attemptText: text.trim(),
      hintsUsed,
    });
    setRevealedSolutions((prev) => ({ ...prev, [exercise.id]: true }));
    setFeedback((prev) => ({
      ...prev,
      [exercise.id]: {
        ok: true,
        text: "Démarche enregistrée. Compare-la avec la correction ou fais-la relire par Fayd.",
      },
    }));
  }

  function revealNextHint(exercise: ExerciseItem) {
    setRevealedHints((prev) => {
      const current = prev[exercise.id] || 0;
      const next = Math.min(exercise.hints.length, current + 1);
      return { ...prev, [exercise.id]: next };
    });
  }

  const chapterStats = computeChapterStats(activeChapter, progress);
  const currentAttemptText = (exercise: ExerciseItem) => {
    if (exercise.kind === "numeric") return numericInputs[exercise.id] || "";
    if (exercise.kind === "guided") return guidedInputs[exercise.id] || "";
    const idx = selectedOptions[exercise.id];
    return idx !== undefined ? exercise.options?.[idx] || "" : "";
  };

  const chapterListContent = (
    <div className="chapter-rail-inner">
      <div className="subject-filter-pills" role="group" aria-label="Filtrer par matière">
        <button
          type="button"
          className={`filter-chip ${subjectFilter === "all" ? "active" : ""}`}
          onClick={() => setSubjectFilter("all")}
        >
          Toutes
        </button>
        <button
          type="button"
          className={`filter-chip ${subjectFilter === "Mathématiques" ? "active" : ""}`}
          onClick={() => setSubjectFilter("Mathématiques")}
        >
          Maths
        </button>
        <button
          type="button"
          className={`filter-chip ${subjectFilter === "Physique-Chimie" ? "active" : ""}`}
          onClick={() => setSubjectFilter("Physique-Chimie")}
        >
          Physique
        </button>
      </div>
      <div className="chapter-list" role="list">
        {visibleChapters.map((item) => {
          const stats = computeChapterStats(item, progress);
          const active = item.id === activeChapter.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`chapter-nav-item ${active ? "active" : ""}`}
              onClick={() => selectChapter(item)}
            >
              <span className="chapter-nav-icon" aria-hidden="true">
                {item.subject === "Physique-Chimie" ? <Atom size={16} /> : <Calculator size={16} />}
              </span>
              <span className="chapter-nav-copy">
                <strong>{item.title}</strong>
                <small className="tabular-nums">
                  {stats.solvedExercises}/{stats.totalExercises} ex. · {stats.masteryPercent}%
                </small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="learn-shell">
      <aside className="chapter-rail" aria-label="Programme 2BAC">
        <div className="chapter-rail-head">Programme 2BAC · {profile.track}</div>
        {chapterListContent}
      </aside>

      <div className="learn-main">
        <header className="learn-header">
          <div className="learn-header-top">
            <button
              type="button"
              className="mobile-menu chapter-sheet-trigger"
              onClick={() => setChapterSheetOpen(true)}
              aria-label="Choisir un chapitre"
            >
              <Menu size={16} aria-hidden="true" />
            </button>
            <div className="learn-breadcrumbs">
              <span className="subject-badge">
                {activeChapter.subject === "Physique-Chimie" ? (
                  <Atom size={14} aria-hidden="true" />
                ) : (
                  <Calculator size={14} aria-hidden="true" />
                )}
                {activeChapter.subject}
              </span>
              <span className="meta-muted tabular-nums">
                {activeChapter.estimatedMinutes} min · {chapterStats.masteryPercent}% maîtrisé
              </span>
            </div>
          </div>
          <h1>{activeChapter.title}</h1>
          <p className="learn-overview">{activeChapter.overview}</p>

          <div className="mode-tabs" role="tablist" aria-label="Mode d'étude">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "lesson"}
              className={`mode-tab ${mode === "lesson" ? "active" : ""}`}
              onClick={() => setMode("lesson")}
            >
              <BookOpen size={16} aria-hidden="true" />
              Apprendre
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "cards"}
              className={`mode-tab ${mode === "cards" ? "active" : ""}`}
              onClick={() => setMode("cards")}
            >
              <Layers size={16} aria-hidden="true" />
              Mémoriser
              <span className="tab-count tabular-nums">{dueCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "practice"}
              className={`mode-tab ${mode === "practice" ? "active" : ""}`}
              onClick={() => setMode("practice")}
            >
              <Brain size={16} aria-hidden="true" />
              S’exercer
              <span className="tab-count tabular-nums">
                {chapterStats.solvedExercises}/{chapterStats.totalExercises}
              </span>
            </button>
          </div>
        </header>

        {mode === "lesson" && (
          <section className="learn-panel" aria-label="Fiche de cours">
            <div className="lesson-grid">
              {activeChapter.lessonSections.map((section) => (
                <article key={section.title} className="lesson-card">
                  <h2>{section.title}</h2>
                  <p>{section.summary}</p>
                  {section.formula && (
                    <div className="lesson-formula">
                      <MathText content={section.formula} />
                    </div>
                  )}
                  {section.example && (
                    <div className="lesson-example">
                      <strong>Exemple :</strong> <MathText content={section.example} />
                    </div>
                  )}
                </article>
              ))}
            </div>

            <aside className="pitfall-card">
              <div className="pitfall-title">Piège fréquent au bac</div>
              <MathText content={activeChapter.pitfall} />
            </aside>

            <div className="lesson-footer-actions">
              <button
                type="button"
                className={`btn ${chapterStats.lessonRead ? "btn-light" : "btn-primary"}`}
                onClick={handleMarkLessonRead}
                aria-pressed={chapterStats.lessonRead}
              >
                <span className="btn-label-stack">
                  <span data-hidden={chapterStats.lessonRead ? "true" : undefined}>
                    Marquer la leçon comme lue
                  </span>
                  <span data-hidden={chapterStats.lessonRead ? undefined : "true"}>
                    <Check size={16} aria-hidden="true" /> Leçon lue
                  </span>
                </span>
              </button>
              <button type="button" className="btn btn-light" onClick={() => setMode("cards")}>
                Mémoriser les formules ({dueCount})
                <ChevronRight size={16} className="icon-directional" aria-hidden="true" />
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setMode("practice")}>
                Passer aux exercices
                <ChevronRight size={16} className="icon-directional" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {mode === "cards" && (
          <section className="learn-panel" aria-label="Cartes mémoire">
            <div className="cards-toolbar">
              <span className="meta-muted tabular-nums">
                {dueCount > 0
                  ? `${dueCount} carte${dueCount > 1 ? "s" : ""} à revoir aujourd'hui`
                  : "Toutes les cartes de ce chapitre sont maîtrisées"}
              </span>
              <div className="cards-toolbar-actions">
                <button
                  type="button"
                  className="btn btn-light btn-compact"
                  onClick={() => {
                    setShowAllCards((v) => !v);
                    setCardIndex(0);
                    setCardFlipped(false);
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  {showAllCards ? "Uniquement à revoir" : "Revoir tout le paquet"}
                </button>
              </div>
            </div>

            {currentCard ? (
              <div className="flashcard-stage">
                <div className="flashcard-meta tabular-nums">
                  <span>
                    Carte {safeCardIndex + 1} / {activeDeck.length}
                  </span>
                  <span>
                    {progress.cards[currentCard.id]?.status === "mastered"
                      ? `Maîtrisée (série ${progress.cards[currentCard.id].streak})`
                      : "En cours d'acquisition"}
                  </span>
                </div>

                <div
                  ref={cardSurfaceRef}
                  className={`flashcard-card ${cardFlipped ? "is-flipped" : ""}`}
                  onPointerDown={onCardPointerDown}
                  onPointerMove={onCardPointerMove}
                  onPointerUp={onCardPointerEnd}
                  onPointerCancel={onCardPointerEnd}
                >
                  <div className="flashcard-face-label">
                    {cardFlipped ? "Réponse à retenir" : "Question / Rappel actif"}
                  </div>
                  <div className="flashcard-body">
                    <MathText content={cardFlipped ? currentCard.answer : currentCard.prompt} />
                    {cardFlipped && currentCard.tip && (
                      <div className="flashcard-tip">
                        <strong>Astuce :</strong> <MathText content={currentCard.tip} />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-light flashcard-flip-btn"
                    onClick={() => setCardFlipped((v) => !v)}
                  >
                    {cardFlipped ? "Voir la question" : "Afficher la réponse"}
                  </button>
                </div>

                <div className="flashcard-controls">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => handleReviewCard(false)}
                  >
                    <ChevronLeft size={16} className="icon-directional" aria-hidden="true" />À
                    revoir
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleReviewCard(true)}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                    Acquis
                  </button>
                </div>
                <p className="flashcard-shortcut-hint">
                  Espace pour retourner · Glisser ou flèches ← / → pour classer
                </p>
              </div>
            ) : (
              <div className="empty-state">Aucune carte dans ce chapitre.</div>
            )}
          </section>
        )}

        {mode === "practice" && (
          <section className="learn-panel" aria-label="Exercices guidés">
            <div className="exercise-stack">
              {activeChapter.exercises.map((exercise, index) => {
                const state = progress.exercises[exercise.id];
                const isSolved = Boolean(state?.solved);
                const hintCount = revealedHints[exercise.id] || 0;
                const showSolution = Boolean(revealedSolutions[exercise.id]);
                const exerciseFeedback = feedback[exercise.id];

                return (
                  <article key={exercise.id} className="exercise-card">
                    <div className="exercise-card-head">
                      <div>
                        <span className="exercise-index tabular-nums">
                          Exercice {index + 1} · {exercise.difficulty}
                        </span>
                        <h2>{exercise.title}</h2>
                      </div>
                      <span className={`exercise-status ${isSolved ? "solved" : "pending"}`}>
                        {isSolved ? (
                          <>
                            <CheckCircle2 size={14} aria-hidden="true" /> Validé
                          </>
                        ) : (
                          "À pratiquer"
                        )}
                      </span>
                    </div>

                    <div className="exercise-prompt">
                      <MathText content={exercise.prompt} />
                    </div>

                    {exercise.kind === "mcq" && exercise.options && (
                      <div className="mcq-options" role="radiogroup" aria-label={exercise.title}>
                        {exercise.options.map((opt, optIdx) => {
                          const selected = selectedOptions[exercise.id] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={`mcq-option ${selected ? "selected" : ""}`}
                              onClick={() =>
                                setSelectedOptions((prev) => ({
                                  ...prev,
                                  [exercise.id]: optIdx,
                                }))
                              }
                            >
                              <span className="mcq-letter">{String.fromCharCode(65 + optIdx)}</span>
                              <MathText content={opt} />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {exercise.kind === "numeric" && (
                      <div className="numeric-answer-row">
                        <label htmlFor={`num-${exercise.id}`} className="sr-only">
                          Ta réponse numérique pour {exercise.title}
                        </label>
                        <input
                          id={`num-${exercise.id}`}
                          type="text"
                          inputMode="decimal"
                          value={numericInputs[exercise.id] || ""}
                          onChange={(e) =>
                            setNumericInputs((prev) => ({
                              ...prev,
                              [exercise.id]: e.target.value,
                            }))
                          }
                          placeholder="Ex : 6 ou 1/2"
                          className="exercise-input"
                        />
                        {exercise.unit && <span className="unit-badge">{exercise.unit}</span>}
                      </div>
                    )}

                    {exercise.kind === "guided" && (
                      <div className="guided-answer-box">
                        <label htmlFor={`guided-${exercise.id}`}>
                          Rédige tes étapes ou ton idée de départ :
                        </label>
                        <textarea
                          id={`guided-${exercise.id}`}
                          rows={3}
                          value={guidedInputs[exercise.id] || ""}
                          onChange={(e) =>
                            setGuidedInputs((prev) => ({
                              ...prev,
                              [exercise.id]: e.target.value,
                            }))
                          }
                          placeholder="Pose les hypothèses, formules ou premières lignes de calcul…"
                        />
                      </div>
                    )}

                    <div className="exercise-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleCheckExercise(exercise)}
                      >
                        <Check size={16} aria-hidden="true" />
                        {exercise.kind === "guided" ? "Valider et comparer" : "Vérifier"}
                      </button>
                      {hintCount < exercise.hints.length && (
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={() => revealNextHint(exercise)}
                        >
                          <Lightbulb size={15} aria-hidden="true" />
                          Indice ({hintCount + 1}/{exercise.hints.length})
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-light"
                        onClick={() =>
                          setRevealedSolutions((prev) => ({
                            ...prev,
                            [exercise.id]: !prev[exercise.id],
                          }))
                        }
                      >
                        <HelpCircle size={15} aria-hidden="true" />
                        {showSolution ? "Masquer correction" : "Voir correction"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-accent-soft"
                        onClick={() => setTutorExercise(exercise)}
                      >
                        <Sparkles size={15} aria-hidden="true" />
                        Aide de Fayd
                      </button>
                    </div>

                    {exerciseFeedback && (
                      <div
                        className={`exercise-feedback ${exerciseFeedback.ok ? "ok" : "warn"}`}
                        role="status"
                        aria-live="polite"
                      >
                        {exerciseFeedback.text}
                      </div>
                    )}

                    {hintCount > 0 && (
                      <div className="exercise-hints">
                        {exercise.hints.slice(0, hintCount).map((hint, idx) => (
                          <div key={idx} className="hint-item">
                            <strong>Indice {idx + 1} :</strong> <MathText content={hint} />
                          </div>
                        ))}
                      </div>
                    )}

                    {showSolution && (
                      <div className="exercise-solution">
                        <div className="solution-title">Correction détaillée</div>
                        <MathText content={exercise.solution} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <SwipeSheet
        open={chapterSheetOpen}
        onClose={() => setChapterSheetOpen(false)}
        title={`Programme 2BAC · ${profile.track}`}
        subtitle="Choisis un chapitre à réviser"
        variant="bottom"
      >
        {chapterListContent}
      </SwipeSheet>

      <ExerciseTutorDrawer
        open={Boolean(tutorExercise)}
        onClose={() => setTutorExercise(null)}
        profile={profile}
        chapter={activeChapter}
        exercise={tutorExercise}
        studentAttempt={tutorExercise ? currentAttemptText(tutorExercise) : ""}
        demoMode={demoMode}
        onOpenFullTutor={onOpenFullTutor ? (subj) => onOpenFullTutor(subj as Subject) : undefined}
      />
    </div>
  );
}
