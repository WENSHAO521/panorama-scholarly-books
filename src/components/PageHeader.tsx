import type { ReactNode } from "react";
import Container from "@/components/Container";

/** Standard page opening: label, title and lede on the page itself, closed
    by a hairline (small-press style, December 2026). */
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
    <section className="pt-10 lg:pt-16">
      <Container narrow={narrow}>
        <div className="border-b border-line pb-10 lg:pb-14">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="type-h1 max-w-[22ch]">{title}</h1>
        {lede && <p className="lede mt-5 max-w-[44em]">{lede}</p>}
        {children}
        </div>
      </Container>
    </section>
  );
}
