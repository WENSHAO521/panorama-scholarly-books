import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Book3D from "@/components/Book3D";
import { clothOf } from "@/data/cloth";
import type { Book } from "@/data/books";
import { bookCredit, bookLangTag } from "@/data/books";
import { localeHref, pickLocale, type Locale } from "@/lib/locale";
import { bookTypeLabel, licenseLabel, statusLabel } from "@/lib/i18nLabels";

/** "2 volumes" for a multi-volume set page. */
export function volumeCountLabel(n: number, locale: Locale): string {
  return locale === "en" ? `${n} volumes` : locale === "zh-Hant" ? `全 ${n} 冊` : `全 ${n} 册`;
}

function flagNotes(book: Book, locale: Locale): string[] {
  return [
    book.volumeSlugs && book.volumeSlugs.length > 1 ? volumeCountLabel(book.volumeSlugs.length, locale) : null,
    book.status === "Forthcoming" ? statusLabel("Forthcoming", locale) : null,
  ].filter((n): n is string => Boolean(n));
}

function OpenAccessTag({ book, locale }: { book: Book; locale: Locale }) {
  return book.license === "CC BY-NC-ND 4.0" ? <span className="tag">{licenseLabel("Open Access", locale)}</span> : null;
}

function Flags({ book, locale }: { book: Book; locale: Locale }) {
  const notes = flagNotes(book, locale);
  return (
    <>
      {notes.length > 0 && <span className="font-sans text-meta text-ink-3">{notes.join(" · ")}</span>}
      <OpenAccessTag book={book} locale={locale} />
    </>
  );
}

/** Grid card: cover on a shared baseline, then the bibliographic essentials. */
export default function BookCard({ book, locale }: { book: Book; locale: Locale }) {
  const lang = bookLangTag(book);
  return (
    <Link href={localeHref(`/books/${book.slug}`, locale)} className="group flex flex-col rounded-sm">
      <div className="cloth cloth-tile" style={{ "--cloth": clothOf(book.workId) } as CSSProperties}>
        <Book3D book={book} />
      </div>
      <div className="pt-4">
        <p className="meta">
          {bookTypeLabel(book.bookType, locale)}{book.publicationYear ? ` · ${book.publicationYear}` : ""}
        </p>
        <h3 className="type-title text-lead mt-1.5" lang={lang}>
          {book.title}
        </h3>
        <p className="font-sans text-ui text-ink-2 mt-1.5" lang={lang}>{bookCredit(book)}</p>
        <div className="flex flex-wrap gap-1.5 mt-3 empty:hidden">
          <Flags book={book} locale={locale} />
        </div>
      </div>
    </Link>
  );
}

/** Catalogue row: the book on its cloth, then its full record. */
export function BookEntry({ book, locale, headingLevel = 3, moreLabel }: { book: Book; locale: Locale; headingLevel?: 2 | 3; moreLabel: string }) {
  const lang = bookLangTag(book);
  const abstract = pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale);
  const H = headingLevel === 2 ? "h2" : "h3";
  const href = localeHref(`/books/${book.slug}`, locale);
  return (
    <article className="group grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] gap-x-5 sm:gap-x-9 gap-y-5 items-start">
      <Link href={href} className="block rounded-sm" tabIndex={-1} aria-hidden="true">
        <div className="cloth cloth-tile" style={{ "--cloth": clothOf(book.workId) } as CSSProperties}>
          <Book3D book={book} />
        </div>
      </Link>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="eyebrow">{[bookTypeLabel(book.bookType, locale), book.publicationYear, ...flagNotes(book, locale)].filter(Boolean).join(" · ")}</p>
          <OpenAccessTag book={book} locale={locale} />
        </div>
        <H className="type-title text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] mt-2" lang={lang}>
          <Link href={href} className="draw">{book.title}</Link>
        </H>
        {book.subtitle && <p className="font-serif text-ui sm:text-body text-ink-2 mt-1.5 leading-snug" lang={lang}>{book.subtitle}</p>}
        <p className="text-ui text-ink-2 mt-3" lang={lang}>{bookCredit(book)}</p>
        {abstract && <p className="prose-reading line-clamp-3 mt-4 max-sm:hidden">{abstract}</p>}
        <Link href={href} className="link-arrow mt-4">{moreLabel}<ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}
