import Image, { type ImageProps } from "next/image";
import Link from "next/link";

export function BrandIcon({
  alt = "",
  className,
  preload = false,
}: Pick<ImageProps, "alt" | "className" | "preload">) {
  return (
    <Image
      src="/fayd-logo.png"
      width={1254}
      height={1254}
      alt={alt}
      className={className}
      preload={preload}
    />
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Fayd.ai, accueil">
      <span className="brand-mark">
        <BrandIcon className="brand-logo" alt="" preload />
      </span>
      <span>
        fayd<span style={{ color: "var(--gold)" }}>.</span>ai
      </span>
    </Link>
  );
}
export function Lion({ small = false }: { small?: boolean }) {
  return (
    <BrandIcon
      className={small ? "lion-small" : "lion"}
      alt="Le lion Fayd, mascotte du tuteur"
      preload={small}
    />
  );
}
