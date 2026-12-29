import { ViewTransition } from "react";
import { BrandIcon } from "@/components/brand";

export default function Loading() {
  return (
    <ViewTransition exit="slide-down" default="none">
      <main className="route-loading" role="status" aria-live="polite">
        <div className="route-loading-logo">
          <BrandIcon alt="" eager />
        </div>
        <p>Préparation de ton espace…</p>
      </main>
    </ViewTransition>
  );
}
