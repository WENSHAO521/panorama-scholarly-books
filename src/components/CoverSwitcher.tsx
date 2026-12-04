"use client";

import { useState } from "react";
import BookCover from "@/components/BookCover";
import type { Book } from "@/data/books";

/**
 * Covers of a multi-volume set: one shown at a time, with a labelled button
 * per volume. Each volume keeps its own cover; nothing is composited.
 */
export default function CoverSwitcher({ volumes, labels, groupLabel, altPrefix }: { volumes: Book[]; labels: string[]; groupLabel: string; altPrefix: string }) {
  const [i, setI] = useState(0);
  const current = volumes[i];
  return (
    <div>
      <div className="bg-stone rounded-[var(--radius-xl)] px-[14%] py-[14%]">
        <BookCover book={current} alt={`${altPrefix}${current.title}`} eager />
      </div>
      <div role="group" aria-label={groupLabel} className="flex flex-wrap gap-2 mt-3">
        {volumes.map((v, k) => (
          <button
            key={v.slug}
            type="button"
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className={`min-h-[36px] px-3 font-sans text-meta border rounded-full ${
              k === i ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink hover:text-ink"
            }`}
          >
            {labels[k]}
          </button>
        ))}
      </div>
    </div>
  );
}
