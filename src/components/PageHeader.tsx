import type { ReactNode } from "react";
import Container from "@/components/Container";

/** Standard page opening: a grey band with a crimson tab, label, title, lede. */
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
    <section className="bg-stone-soft border-b border-line pt-10 pb-12 lg:pt-14 lg:pb-16">
      <Container narrow={narrow}>
        <span className="rule-ww mb-5" aria-hidden="true" />
        {eyebrow && <p className="rubric mb-3">{eyebrow}</p>}
        <h1 className="type-h1 max-w-[22ch]">{title}</h1>
        {lede && <p className="lede mt-5 max-w-[44em]">{lede}</p>}
        {children}
      </Container>
    </section>
  );
}
