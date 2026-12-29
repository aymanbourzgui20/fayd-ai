"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const DISMISS_DISTANCE_PX = 110;
const DISMISS_VELOCITY_PX_PER_MS = 0.45;

export function SwipeSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  variant = "bottom",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  variant?: "bottom" | "side";
}) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const dragRef = useRef<{
    pointerId: number | null;
    startCoord: number;
    startTime: number;
    currentOffset: number;
  }>({
    pointerId: null,
    startCoord: 0,
    startTime: 0,
    currentOffset: 0,
  });

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const sheetEl = sheetRef.current;
    const backdropEl = backdropRef.current;
    if (sheetEl) {
      sheetEl.style.transform = "";
      sheetEl.style.transition = "";
      sheetEl.removeAttribute("data-swiping");
    }
    if (backdropEl) {
      backdropEl.style.opacity = "";
      backdropEl.style.transition = "";
    }

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      if (openerRef.current && typeof openerRef.current.focus === "function") {
        openerRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  function applyDragTransform(rawDelta: number) {
    const sheetEl = sheetRef.current;
    const backdropEl = backdropRef.current;
    if (!sheetEl) return;

    const isSide = variant === "side";
    // Rubber-band resistance past the closed/rest edge (no brick-wall stop).
    const offset = rawDelta < 0 ? -Math.pow(Math.abs(rawDelta), 0.72) : rawDelta;

    dragRef.current.currentOffset = offset;
    sheetEl.style.transform = isSide ? `translateX(${-offset}px)` : `translateY(${offset}px)`;

    if (backdropEl) {
      const size = isSide ? sheetEl.offsetWidth || 300 : sheetEl.offsetHeight || 420;
      const ratio = Math.max(0.08, Math.min(1, 1 - Math.max(0, offset) / size));
      backdropEl.style.opacity = String(ratio);
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    // Ignore secondary touches during an active drag.
    if (dragRef.current.pointerId !== null) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select")) return;

    const sheetEl = sheetRef.current;
    const backdropEl = backdropRef.current;
    if (!sheetEl) return;

    dragRef.current.pointerId = event.pointerId;
    dragRef.current.startCoord = variant === "side" ? event.clientX : event.clientY;
    dragRef.current.startTime = performance.now();
    dragRef.current.currentOffset = 0;

    sheetEl.setAttribute("data-swiping", "true");
    sheetEl.style.transition = "none";
    if (backdropEl) backdropEl.style.transition = "none";
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current.pointerId !== event.pointerId) return;
    const coord = variant === "side" ? event.clientX : event.clientY;
    const rawDelta =
      variant === "side" ? dragRef.current.startCoord - coord : coord - dragRef.current.startCoord;
    applyDragTransform(rawDelta);
  }

  function finishDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current.pointerId !== event.pointerId) return;
    const elapsed = Math.max(1, performance.now() - dragRef.current.startTime);
    const offset = dragRef.current.currentOffset;
    const velocity = offset / elapsed;

    dragRef.current.pointerId = null;
    dragRef.current.currentOffset = 0;

    const sheetEl = sheetRef.current;
    const backdropEl = backdropRef.current;
    if (sheetEl) {
      sheetEl.removeAttribute("data-swiping");
      sheetEl.style.transition = "";
    }
    if (backdropEl) {
      backdropEl.style.transition = "";
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (offset >= DISMISS_DISTANCE_PX || velocity >= DISMISS_VELOCITY_PX_PER_MS) {
      onClose();
      return;
    }

    if (sheetEl) {
      sheetEl.style.transform = "";
      if (!prefersReduced) {
        sheetEl.style.transition = "transform var(--duration-drawer) var(--ease-drawer)";
      }
    }
    if (backdropEl) {
      backdropEl.style.opacity = "";
    }
  }

  return (
    <div
      className={`sheet-root sheet-${variant}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div ref={backdropRef} className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={sheetRef} className={`sheet-surface sheet-surface-${variant}`}>
        <div
          className="sheet-header"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          {variant === "bottom" && <span className="sheet-handle" aria-hidden="true" />}
          <div className="sheet-title-row">
            <div className="sheet-title-text">
              <h2 id={titleId}>{title}</h2>
              {subtitle && <p>{subtitle}</p>}
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              className="sheet-close"
              onClick={onClose}
              aria-label="Fermer le panneau"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
