import { BrandIcon } from "@/components/brand";

export default function Loading() {
  return (
    <main className="route-loading" role="status" aria-live="polite">
      <div className="route-loading-logo">
        <BrandIcon alt="" preload />
      </div>
      <p>Préparation de ton espace…</p>
    </main>
  );
}
