"use client";

import { useState } from "react";
import SlidingPill from "@/components/motion/SlidingPill";
import CoverZoom from "@/components/CoverZoom";
import type { Book } from "@/data/books";
import type { Locale } from "@/lib/locale";

/**
 * Covers of a multi-volume set: one shown at a time, with a labelled button
 * per volume. Each volume keeps its own cover; nothing is composited.
 */
export default function CoverSwitcher({ volumes, labels, groupLabel, altPrefix, locale }: { volumes: Book[]; labels: string[]; groupLabel: string; altPrefix: string; locale: Locale }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <CoverZoom books={volumes} index={i} onIndexChange={setI} altPrefix={altPrefix} locale={locale} />
      <div role="group" aria-label={groupLabel} className="flex flex-wrap justify-center gap-1 mt-8 p-1 rounded-full bg-black/20 w-fit mx-auto">
        {volumes.map((v, k) => (
          <button
            key={v.slug}
            type="button"
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className={`relative isolate min-h-9 px-4 text-meta rounded-full transition-colors cursor-pointer ${k === i ? "text-ink" : "text-white/85 hover:text-white"}`}
          >
            {k === i && <SlidingPill group="volumes" className="bg-white" />}
            {labels[k]}
          </button>
        ))}
      </div>
    </div>
  );
}
