import type { ReactNode } from "react";
import Container from "@/components/Container";

/** Standard page opening: the double rule, a cinnabar rubric, title, lede. */
export default function PageHeader({
  eyebrow,
  title,
  lede,
  children,
  narrow = false,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  narrow?: boolean;
}) {
  return (
    <section className="pt-10 pb-12 lg:pt-16 lg:pb-16">
      <Container narrow={narrow}>
        <span className="rule-ww" aria-hidden="true" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-5 pt-6 lg:pt-8">
          <div className={narrow ? "lg:col-span-12" : "lg:col-span-8"}>
            {eyebrow && <p className="rubric mb-4">{eyebrow}</p>}
            <h1 className="type-h1 max-w-[20ch]">{title}</h1>
          </div>
          {lede && (
            <p className={`lede max-w-[40em] ${narrow ? "lg:col-span-12" : "lg:col-span-8"}`}>{lede}</p>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}
