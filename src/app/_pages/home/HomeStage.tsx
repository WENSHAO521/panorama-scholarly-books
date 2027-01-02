"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";
import Tilt from "@/components/motion/Tilt";
import SlidingPill from "@/components/motion/SlidingPill";

// The moving cloth is a WebGL canvas. It loads after the page has painted;
// until then, and without WebGL, the stage is the plain cloth colour.
const Silk = dynamic(() => import("@/components/motion/Silk"), { ssr: false });

export interface StageBook {
  slug: string;
  href: string;
  title: string;
  lang: string;
  credit: string;
  facts: string;
  cloth: string;
  cover: ReactNode;
}

/**
 * Opening of the home page: what the press does, beside one book at a time.
 * Choosing another title changes the book and re-dyes the cloth.
 */
export default function HomeStage({ books, children, labels }: {
  books: StageBook[];
  children: ReactNode;
  labels: { choose: string; prev: string; next: string; read: string };
}) {
  const [[i, dir], setState] = useState<[number, number]>([0, 1]);
  const go = (next: number) => setState([(next + books.length) % books.length, next > i ? 1 : -1]);
  const book = books[i];

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="home-title" className="px-3 -mt-[3.25rem]">
        <div className="cloth on-cloth mx-auto max-w-[1520px]" style={{ "--cloth": book?.cloth } as CSSProperties}>
          {book && (
            <div className="absolute inset-0 -z-10 opacity-65" aria-hidden="true">
              <Silk color={book.cloth} speed={1.6} scale={0.8} rotation={0.35} noiseIntensity={0.7} sheen={0.14} glow={0.08} depth={0.3} ripple={0.4} clickRipple={false} dpr={1} />
            </div>
          )}
          <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 items-center pt-28 lg:pt-32 pb-6 lg:min-h-[min(46rem,calc(100svh-1.5rem))] grid-rows-[1fr_auto]">
            <div className="lg:col-span-7">{children}</div>

            {book && (
              <div className="lg:col-span-5 mt-12 lg:mt-0">
                <div className="relative grid place-items-center h-[330px] sm:h-[400px] lg:h-[440px]">
                  <AnimatePresence initial={false} mode="popLayout" custom={dir}>
                    <motion.div
                      key={book.slug}
                      custom={dir}
                      variants={{
                        enter: (d: number) => ({ opacity: 0, x: d * 110, rotateY: d * 50 }),
                        center: { opacity: 1, x: 0, rotateY: 0 },
                        exit: (d: number) => ({ opacity: 0, x: d * -110, rotateY: d * -50 }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ type: "spring", stiffness: 190, damping: 25 }}
                      className="w-[200px] sm:w-[244px] lg:w-[268px]"
                      style={{ transformPerspective: 1400, transformStyle: "preserve-3d" }}
                    >
                      <Tilt amount={10}>
                        <Link href={book.href} tabIndex={-1} aria-hidden="true" className="block">{book.cover}</Link>
                      </Tilt>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex items-center justify-between gap-3 max-w-[420px] mx-auto">
                  <button type="button" onClick={() => go(i - 1)} className="btn-icon shrink-0" aria-label={labels.prev}><CaretLeft size={18} aria-hidden="true" /></button>
                  <div className="text-center min-w-0" aria-live="polite">
                    <h2 id="featured-title" lang={book.lang} className="type-title text-h4">
                      <Link href={book.href} className="draw">{book.title}</Link>
                    </h2>
                    <p className="meta mt-1"><span lang={book.lang}>{book.credit}</span> · {book.facts}</p>
                  </div>
                  <button type="button" onClick={() => go(i + 1)} className="btn-icon shrink-0" aria-label={labels.next}><CaretRight size={18} aria-hidden="true" /></button>
                </div>
              </div>
            )}

            {books.length > 1 && (
              <div role="group" aria-label={labels.choose} className="max-lg:hidden lg:col-span-12 mt-10 flex justify-between gap-1 rounded-full bg-black/20 p-1.5">
                {books.map((b, k) => (
                  <button
                    key={b.slug}
                    type="button"
                    lang={b.lang}
                    aria-pressed={k === i}
                    onClick={() => setState([k, k > i ? 1 : -1])}
                    className={`relative isolate flex-1 min-w-0 h-11 px-4 rounded-full font-serif text-ui truncate transition-colors duration-300 cursor-pointer ${k === i ? "text-ink" : "text-white/85 hover:text-white"}`}
                  >
                    {k === i && <SlidingPill group="stage" className="bg-white" />}
                    {b.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export function StageActions({ browse, submit }: { browse: { href: string; label: string }; submit: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap gap-3 mt-9 enter-3">
      <Link href={browse.href} className="btn btn-primary">
        {browse.label}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
      <Link href={submit.href} className="btn btn-secondary">{submit.label}</Link>
    </div>
  );
}
