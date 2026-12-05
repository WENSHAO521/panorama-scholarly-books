"use client";

import { useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight, MagnifyingGlassPlus, X } from "@phosphor-icons/react/dist/ssr";
import BookCover from "@/components/BookCover";
import type { Book } from "@/data/books";
import { bookLangTag } from "@/data/books";
import type { Locale } from "@/lib/locale";

const copy: Record<Locale, { open: string; close: string; prev: string; next: string; dialog: string }> = {
  en: { open: "Enlarge cover", close: "Close", prev: "Previous cover", next: "Next cover", dialog: "Cover image" },
  "zh-Hant": { open: "放大封面", close: "關閉", prev: "上一張封面", next: "下一張封面", dialog: "封面圖片" },
  "zh-Hans": { open: "放大封面", close: "关闭", prev: "上一张封面", next: "下一张封面", dialog: "封面图片" },
};

/**
 * Book detail cover in its stone frame. A cover with a real image opens a
 * full-screen viewer on click: Esc, the close button or a click outside the
 * image closes it; with several covers (a multi-volume set), the arrow keys
 * and the side buttons step through them. Typographic placeholders stay
 * static, as there is nothing more to see at a larger size.
 */
export default function CoverZoom({
  books,
  index = 0,
  onIndexChange,
  altPrefix,
  locale,
}: {
  books: Book[];
  index?: number;
  onIndexChange?: (i: number) => void;
  altPrefix: string;
  locale: Locale;
}) {
  const t = copy[locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(index);

  const zoomable = books.filter((b) => b.coverImage);
  const current = books[index];
  const many = zoomable.length > 1;
  const shown = zoomable[Math.min(view, zoomable.length - 1)];

  const step = (d: number) => {
    const n = (view + d + zoomable.length) % zoomable.length;
    setView(n);
    onIndexChange?.(books.indexOf(zoomable[n]));
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const openViewer = () => {
    setView(Math.max(0, zoomable.indexOf(current)));
    setOpen(true);
  };

  const onClosed = () => {
    setOpen(false);
    document.documentElement.style.overflow = "";
    triggerRef.current?.focus();
  };

  const alt = `${altPrefix}${current.title}`;
  const frame = "bg-stone rounded-[var(--radius-xl)] px-[14%] py-[14%]";

  if (!current.coverImage) {
    return (
      <div className={frame}>
        <BookCover book={current} alt={alt} eager />
      </div>
    );
  }

  return (
    <>
      <div className={`${frame} relative`}>
        <button
          ref={triggerRef}
          type="button"
          onClick={openViewer}
          aria-haspopup="dialog"
          aria-label={`${t.open}${locale === "en" ? ": " : "："}${current.title}`}
          className="group block w-full cursor-zoom-in rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <BookCover book={current} alt="" eager />
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-3 inline-flex items-center justify-center w-8 h-8 rounded-full bg-paper/85 text-ink-2 shadow-sm transition-colors group-hover:text-ink"
          >
            <MagnifyingGlassPlus size={16} />
          </span>
        </button>
      </div>

      <dialog
        ref={dialogRef}
        onClose={onClosed}
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.backdrop) setOpen(false);
        }}
        onKeyDown={(e) => {
          if (!many) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
        aria-label={t.dialog}
        className="m-0 w-screen h-[100dvh] max-w-none max-h-none p-0 bg-transparent backdrop:bg-ink/90"
      >
        {open && shown && (
          <div data-backdrop="1" className="relative flex flex-col items-center justify-center w-full h-full px-4 sm:px-20 py-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shown.coverImage}
              width={shown.coverSize?.[0] ?? 800}
              height={shown.coverSize?.[1] ?? 1200}
              alt={`${altPrefix}${shown.title}`}
              className="block w-auto h-auto max-w-full max-h-full object-contain cursor-zoom-out shadow-[0_8px_40px_rgba(0,0,0,0.45)]"
              onClick={() => setOpen(false)}
            />
            <p data-backdrop="1" className="absolute bottom-4 inset-x-4 text-center font-sans text-meta text-paper/80" aria-live="polite">
              <span lang={bookLangTag(shown)}>{shown.title}</span>
              {many && <span className="ml-2 tabular-nums">{view + 1} / {zoomable.length}</span>}
            </p>

            <button
              type="button"
              autoFocus
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="absolute top-3 right-3 inline-flex items-center justify-center w-11 h-11 rounded-full text-paper/85 hover:text-paper hover:bg-paper/10 focus-visible:outline-2 focus-visible:outline-paper"
            >
              <X size={22} aria-hidden="true" />
            </button>

            {many && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={t.prev}
                  className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-ink/40 text-paper/85 hover:text-paper hover:bg-paper/10 focus-visible:outline-2 focus-visible:outline-paper"
                >
                  <CaretLeft size={22} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={t.next}
                  className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-ink/40 text-paper/85 hover:text-paper hover:bg-paper/10 focus-visible:outline-2 focus-visible:outline-paper"
                >
                  <CaretRight size={22} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
