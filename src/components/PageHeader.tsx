import type { ReactNode } from "react";
import Container from "@/components/Container";

/**
 * Page opening: the title alone on the left, its lead set against it on the
 * right, both on one baseline. Pages about the house add `photo`, a wide
 * band that opens out as it scrolls into view.
 */
export default function PageHeader({ title, lede, children, photo }: {
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  photo?: string;
}) {
  return (
    <>
      <section className="pt-16 lg:pt-24 pb-10 lg:pb-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-5 items-end">
            <h1 className="type-h1 lg:col-span-6 max-w-[16em] enter">{title}</h1>
            {(lede || children) && (
              <div className="lg:col-span-6 lg:col-start-7 max-w-[40em] enter-2">
                {lede && <p className="lede">{lede}</p>}
                {children}
              </div>
            )}
          </div>
        </Container>
      </section>
      {photo && (
        <div className="px-3 mb-12 lg:mb-20">
          <Photo name={photo} priority className="photo-open mx-auto max-w-[1520px] aspect-[4/3] sm:aspect-[2/1] lg:aspect-[5/2]" sizes="100vw" />
        </div>
      )}
    </>
  );
}

/** A stock photograph (src/data/photoCredits.ts) in a rounded frame. */
export function Photo({ name, alt = "", className = "", priority = false, sizes = "(min-width: 1024px) 40vw, 100vw" }: { name: string; alt?: string; className?: string; priority?: boolean; sizes?: string }) {
  return (
    <div className={`photo ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/photos/${name}-960.webp`}
        srcSet={`/images/photos/${name}-500.webp 500w, /images/photos/${name}-960.webp 960w, /images/photos/${name}.webp 1280w`}
        sizes={sizes}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}
