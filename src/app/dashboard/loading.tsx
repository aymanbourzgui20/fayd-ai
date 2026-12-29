import { ViewTransition } from "react";

export default function DashboardLoading() {
  return (
    <ViewTransition exit="slide-down" default="none">
      <div
        className="page-content skeleton-page"
        aria-busy="true"
        aria-label="Chargement du tableau de bord"
      >
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-subtitle" />
        <div className="stat-grid">
          <div className="skeleton-box skeleton-stat" />
          <div className="skeleton-box skeleton-stat" />
          <div className="skeleton-box skeleton-stat" />
          <div className="skeleton-box skeleton-stat" />
        </div>
        <div className="skeleton-box skeleton-hero" />
        <div className="subject-grid three-up">
          <div className="skeleton-box skeleton-card" />
          <div className="skeleton-box skeleton-card" />
          <div className="skeleton-box skeleton-card" />
        </div>
      </div>
    </ViewTransition>
  );
}
