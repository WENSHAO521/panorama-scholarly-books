"use client";

import { useEffect, useState, type ReactNode } from "react";
import SlidingPill from "@/components/motion/SlidingPill";

export const onThisPage = { en: "On this page", "zh-Hant": "本頁內容", "zh-Hans": "本页内容" } as const;

/**
 * Index of a long page. Wide screens: a list that stays beside the text, the
 * section being read marked. Phones: a row of chips that scrolls sideways.
 */
export default function SectionNav({ label, items, children }: { label: string; items: { id: string; label: ReactNode }[]; children?: ReactNode }) {
  const [active, setActive] = useState<string | undefined>(items[0]?.id);
  const ids = items.map((i) => i.id).join(" ");

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const els = ids.split(" ").map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = els.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.3);
      setActive((atEnd ? els.at(-1) : passed.at(-1) ?? els[0])?.id);
    };
    const onScroll = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ids]);

  return (
    <div className="lg:sticky lg:top-28 min-w-0">
      <nav aria-label={label}>
        <p className="eyebrow mb-3 max-lg:sr-only">{label}</p>
        <ul className="flex lg:flex-col gap-2 lg:gap-0.5 lg:-ml-4 max-lg:-mx-5 max-lg:px-5 max-lg:py-1 overflow-x-auto lg:overflow-visible no-scrollbar">
          {items.map((s) => {
            const on = s.id === active;
            return (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={on ? "true" : undefined}
                  className={`relative isolate inline-flex items-center min-h-10 px-4 rounded-full text-ui whitespace-nowrap lg:whitespace-normal transition-colors max-lg:bg-stone-soft ${on ? "text-ink font-medium" : "text-ink-3 hover:text-ink"}`}
                >
                  {on && <span className="max-lg:hidden"><SlidingPill group="section-nav" className="bg-stone-soft" /></span>}
                  {s.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      {children && <div className="mt-8 max-lg:hidden">{children}</div>}
    </div>
  );
}

/** Index on the left, text on the right. */
export function DocLayout({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10">
      <div className="lg:col-span-3 min-w-0">{nav}</div>
      <div className="lg:col-span-8 lg:col-start-5 min-w-0 grid grid-cols-1 gap-16 lg:gap-24">{children}</div>
    </div>
  );
}

export function DocSection({ id, title, lead, children }: { id: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="min-w-0">
      <h2 id={`h-${id}`} className="type-h2">{title}</h2>
      {lead && <p className="text-ink-2 mt-4 max-w-[44em]">{lead}</p>}
      {children && <div className="mt-7">{children}</div>}
    </section>
  );
}
