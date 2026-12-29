import Image, { type ImageProps } from "next/image";
import Link from "next/link";

export function BrandIcon({
  alt = "",
  className,
  eager = false,
}: Pick<ImageProps, "alt" | "className"> & { eager?: boolean }) {
  return (
    <Image
      src="/fayd-logo.png"
      width={1254}
      height={1254}
      alt={alt}
      className={className}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
    />
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Fayd.ai, accueil">
      <span className="brand-mark">
        <BrandIcon className="brand-logo" alt="" eager />
      </span>
      <span translate="no">
        fayd<span style={{ color: "var(--gold)" }}>.</span>ai
      </span>
    </Link>
  );
}

export function Lion({ small = false, eager = true }: { small?: boolean; eager?: boolean }) {
  return (
    <BrandIcon
      className={small ? "lion-small" : "lion"}
      alt="Le lion Fayd, mascotte du tuteur"
      eager={eager}
    />
  );
}
