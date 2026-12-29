import { ViewTransition } from "react";

export default function PracticeLoading() {
  return (
    <ViewTransition exit="slide-down" default="none">
      <div className="learn-skeleton" aria-busy="true" aria-label="Chargement des exercices">
        <div className="skeleton-box skeleton-rail" />
        <div className="learn-skeleton-body">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-subtitle" />
          <div className="skeleton-box skeleton-hero" />
          <div className="skeleton-box skeleton-hero" />
        </div>
      </div>
    </ViewTransition>
  );
}
