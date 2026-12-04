"use client";

import { useState } from "react";
import type { Book } from "@/data/books";
import BookCard from "@/components/BookCard";
import type { Locale } from "@/lib/locale";

type Tab = { id: string; label: string; books: Book[] };

/** New releases / Forthcoming / All, as on the Yale and Columbia home pages. */
export default function BookTabs({ tabs, locale }: { tabs: Tab[]; locale: Locale }) {
  const visible = tabs.filter((t) => t.books.length > 0);
  const [active, setActive] = useState(visible[0]?.id);
  const current = visible.find((t) => t.id === active) ?? visible[0];
  if (!current) return null;
  return (
    <div>
      <div role="tablist" aria-label="Books" className="flex gap-6 sm:gap-8 border-b border-line mb-10 overflow-x-auto no-scrollbar">
        {visible.map((t) => {
          const on = t.id === current.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`tab-${t.id}`}
              id={`tabbtn-${t.id}`}
              onClick={() => setActive(t.id)}
              className={`relative shrink-0 pb-3 font-sans font-medium text-ui transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] ${
                on ? "text-ink after:bg-brand" : "text-ink-3 hover:text-ink after:bg-transparent"
              }`}
            >
              {t.label}
              <span className="ml-1.5 text-ink-3 font-normal tabular-nums">{t.books.length}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`tab-${current.id}`} aria-labelledby={`tabbtn-${current.id}`} className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 gap-y-12">
        {current.books.slice(0, 8).map((b) => (
          <BookCard key={b.slug} book={b} locale={locale} />
        ))}
      </div>
    </div>
  );
}
