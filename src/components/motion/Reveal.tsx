"use client";

/* After InView in motion-primitives (https://motion-primitives.com, MIT).
   The server HTML stays visible: only blocks still below the fold once the
   page is running are hidden and then revealed, so nothing depends on
   JavaScript for crawlers or a slow connection. */
import { useEffect, useRef, type ElementType, type ReactNode } from "react";

export default function Reveal({ children, as: Tag = "div", className, delay = 0, id }: { children: ReactNode; as?: ElementType; className?: string; delay?: number; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;
    el.dataset.reveal = "wait";
    const show = () => {
      el.dataset.reveal = "in";
      io.disconnect();
    };
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting || e.boundingClientRect.top < 0) && show(), { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    // A keyboard user must never land on something still hidden.
    el.addEventListener("focusin", show, { once: true });
    return () => {
      io.disconnect();
      el.removeEventListener("focusin", show);
      delete el.dataset.reveal;
    };
  }, []);
  return (
    <Tag ref={ref} id={id} className={className} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  );
}
