"use client";

/* A list whose books follow the pointer, after the cursor in motion-primitives
   (https://motion-primitives.com, MIT). Decorative: the same titles are in
   the text of each row, and touch screens show the covers in the row. */
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Book3D from "@/components/Book3D";
import { clothOf } from "@/data/cloth";
import type { Book } from "@/data/books";

const spring = { stiffness: 260, damping: 28, mass: 0.6 };

/** Rows carry data-trail="n", the index of their covers. */
export default function CoverTrail({ covers, className, children }: { covers: Book[][]; className?: string; children: ReactNode }) {
  const still = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const shown = useRef(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, spring);
  const y = useSpring(py, spring);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || still) return;
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-trail]");
    px.set(e.clientX);
    py.set(e.clientY);
    if (!shown.current) {
      // Appear at the pointer instead of flying in from the last place.
      x.jump(e.clientX);
      y.jump(e.clientY);
      shown.current = true;
    }
    if (row) setActive(Number(row.dataset.trail));
  };
  const books = active === null ? [] : covers[active];

  return (
    <>
      <ul className={className} onPointerMove={onMove} onPointerLeave={() => { setActive(null); shown.current = false; }}>{children}</ul>
      <motion.div aria-hidden="true" style={{ x, y }} className="max-lg:hidden fixed left-0 top-0 z-30 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {books.length > 0 && (
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="flex gap-2 ml-8 -translate-y-1/2"
            >
              {books.map((b) => (
                <div key={b.slug} className="cloth cloth-tile w-40" style={{ "--cloth": clothOf(b.workId) } as CSSProperties}>
                  <Book3D book={b} />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
