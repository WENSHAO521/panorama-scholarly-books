import type { ReactNode } from "react";
import Container from "@/components/Container";

/**
 * Page opening (Books 2.0): a short kicker, the title in the display face,
 * a lead paragraph, and optionally a photograph or another visual on the
 * right. It enters once on load.
 */
export default function PageHeader({
  eyebrow,
  title,
  lede,
  children,
  narrow = false,
  aside,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  narrow?: boolean;
  /** A visual for the right-hand column on wide screens. */
  aside?: ReactNode;
}) {
  const text = (
    <div className="enter">
      {eyebrow && <p className="kicker mb-5">{eyebrow}</p>}
      <h1 className="type-h1 max-w-[20ch]">{title}</h1>
      {lede && <p className="lede mt-6 max-w-[40em]">{lede}</p>}
      {children}
    </div>
  );
  return (
    <section className="pt-12 pb-12 lg:pt-20 lg:pb-16">
      <Container narrow={narrow}>
        {aside ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-center">
            <div className="lg:col-span-7">{text}</div>
            <div className="lg:col-span-5 enter-2">{aside}</div>
          </div>
        ) : (
          text
        )}
      </Container>
    </section>
  );
}

/** A stock photograph in a rounded frame, for page openings and sections. */
export function Photo({ name, alt = "", ratio = "4 / 3", className = "", priority = false }: { name: string; alt?: string; ratio?: string; className?: string; priority?: boolean }) {
  return (
    <div className={`photo ${className}`} style={{ aspectRatio: ratio }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/photos/${name}-960.webp`}
        srcSet={`/images/photos/${name}-500.webp 500w, /images/photos/${name}-960.webp 960w, /images/photos/${name}.webp 1280w`}
        sizes="(min-width: 1024px) 40vw, 100vw"
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}
