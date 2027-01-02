"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CaretDown, Check, Globe } from "@phosphor-icons/react/dist/ssr";
import { LOCALES, HTML_LANG, getLocaleFromPathname, stripLocalePrefix, localeHref, type Locale } from "@/lib/locale";

const SHORT: Record<Locale, string> = { en: "EN", "zh-Hant": "繁", "zh-Hans": "简" };
const NATIVE: Record<Locale, string> = { en: "English", "zh-Hant": "繁體中文", "zh-Hans": "简体中文" };
const BUTTON_LABEL: Record<Locale, string> = {
  en: "Language",
  "zh-Hant": "語言",
  "zh-Hans": "语言",
};

/** Compact disclosure menu. `inline` renders the three options as a row
    (used inside the mobile menu, where a popover would be redundant). */
export default function LanguageMenu({ inline = false }: { inline?: boolean }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const current = getLocaleFromPathname(pathname);
  const basePath = stripLocalePrefix(pathname);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const option = (loc: Locale, cls: string) => (
    <Link
      key={loc}
      href={localeHref(basePath, loc)}
      onClick={(e) => {
        // Keep the reader's place: search, filters, view and in-page anchor
        // carry over to the other language (filter values are language-neutral ids).
        const extra = window.location.search + window.location.hash;
        if (!extra || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const target = localeHref(basePath, loc);
        router.push(`${target.endsWith("/") ? target : `${target}/`}${extra}`);
      }}
      lang={HTML_LANG[loc]}
      hrefLang={HTML_LANG[loc]}
      aria-current={loc === current ? "true" : undefined}
      className={cls}
    >
      <span>{NATIVE[loc]}</span>
      {loc === current && <Check size={14} weight="bold" aria-hidden="true" />}
    </Link>
  );

  if (inline) {
    return (
      <div className="flex flex-wrap gap-2" role="group" aria-label={BUTTON_LABEL[current]}>
        {LOCALES.map((loc) =>
          option(
            loc,
            `chip !min-h-11 !px-5 ${loc === current ? "!bg-brand-tint !text-brand font-medium" : ""}`
          )
        )}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${BUTTON_LABEL[current]}: ${NATIVE[current]}`}
        className="inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-ui text-ink hover:bg-ink/[0.07] transition-colors cursor-pointer"
      >
        <Globe size={16} weight="regular" aria-hidden="true" />
        <span>{SHORT[current]}</span>
        <CaretDown size={10} weight="bold" aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id={listId}
        hidden={!open}
        className="absolute right-0 top-full mt-4 min-w-[184px] p-2 bg-surface rounded-[var(--radius-lg)] ring-1 ring-ink/[0.06] shadow-[var(--shadow-raise)] z-50 enter"
      >
        {LOCALES.map((loc) =>
          option(
            loc,
            `flex items-center justify-between gap-4 px-3.5 py-2.5 rounded-[var(--radius-md)] font-sans text-ui transition-colors ${
              loc === current ? "text-brand font-medium" : "text-ink-2 hover:bg-stone-soft hover:text-ink"
            }`
          )
        )}
      </div>
    </div>
  );
}
