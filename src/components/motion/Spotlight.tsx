"use client";

/* After SpotlightCard in React Bits (https://reactbits.dev, MIT + Commons
   Clause): a soft light follows the pointer across a group of panels. One
   listener serves the whole group; each `.spot` child draws its own light. */
import { useRef, type ElementType, type PointerEvent, type ReactNode } from "react";

export default function SpotlightGroup({ children, as: Tag = "div", className }: { children: ReactNode; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    ref.current?.querySelectorAll<HTMLElement>(".spot").forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  };
  return (
    <Tag ref={ref} className={`spot-group ${className ?? ""}`} onPointerMove={move}>
      {children}
    </Tag>
  );
}
