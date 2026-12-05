import Link from "next/link";
import type { Book } from "@/data/books";
import { bookCredit, bookLangTag } from "@/data/books";
import BookCover from "@/components/BookCover";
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
    <Link href={localeHref(`/books/${book.slug}`, locale)} className="group flex flex-col rounded-control">
      <div className="cover-tile">
        <div className="w-full">
          <BookCover book={book} />
        </div>
      </div>
      <div className="pt-5">
        <p className="meta">
          {bookTypeLabel(book.bookType, locale)}{book.publicationYear ? ` · ${book.publicationYear}` : ""}
        </p>
        <h3 className="font-serif font-medium text-lead leading-snug text-ink mt-2 group-hover:underline underline-offset-4 decoration-1 decoration-line-strong" lang={lang}>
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

/** Cover beside the record: two titles side by side on the homepage. */
export function BookRow({ book, locale }: { book: Book; locale: Locale }) {
  const lang = bookLangTag(book);
  return (
    <Link href={localeHref(`/books/${book.slug}`, locale)} className="group grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-x-5 sm:gap-x-8 items-start rounded-control">
      <BookCover book={book} />
      <div className="min-w-0">
        <p className="meta">
          {bookTypeLabel(book.bookType, locale)}{book.publicationYear ? ` · ${book.publicationYear}` : ""}
        </p>
        <h3 className="font-serif font-medium text-lead leading-snug text-ink mt-2 group-hover:underline underline-offset-4 decoration-1 decoration-line-strong" lang={lang}>
          {book.title}
        </h3>
        {book.subtitle && <p className="font-serif text-ui text-ink-2 mt-1.5 leading-snug" lang={lang}>{book.subtitle}</p>}
        <p className="font-sans text-ui text-ink-2 mt-3" lang={lang}>{bookCredit(book)}</p>
        <div className="flex flex-wrap gap-1.5 mt-3 empty:hidden">
          <Flags book={book} locale={locale} />
        </div>
      </div>
    </Link>
  );
}

/** Wide entry used when only a handful of titles are listed: gives each book
    the room of a catalogue record instead of a sparse grid. */
export function BookEntry({
  book,
  locale,
  headingLevel = 3,
  moreLabel,
}: {
  book: Book;
  locale: Locale;
  headingLevel?: 2 | 3;
  moreLabel: string;
}) {
  const lang = bookLangTag(book);
  const abstract = pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale);
  const H = headingLevel === 2 ? "h2" : "h3";
  const href = localeHref(`/books/${book.slug}`, locale);
  return (
    <article className="grid grid-cols-[minmax(0,7.5rem)_1fr] sm:grid-cols-[minmax(0,12rem)_1fr] lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-x-6 sm:gap-x-10 lg:gap-x-8 gap-y-5 items-start">
      <Link href={href} className="lg:col-span-3 lg:row-span-2 block rounded-control" tabIndex={-1} aria-hidden="true">
        <BookCover book={book} />
      </Link>
      <div className="lg:col-span-8 lg:col-start-5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="eyebrow">{[bookTypeLabel(book.bookType, locale), ...flagNotes(book, locale)].join(" · ")}</p>
          <OpenAccessTag book={book} locale={locale} />
        </div>
        <H className="font-serif text-[clamp(1.125rem,1rem+0.4vw,1.375rem)] leading-tight text-ink mt-3" lang={lang}>
          <Link href={href} className="hover:underline underline-offset-4 decoration-1 decoration-line-strong">
            {book.title}
          </Link>
        </H>
        {book.subtitle && (
          <p className="font-serif text-ui sm:text-lead text-ink-2 mt-2 leading-snug" lang={lang}>
            {book.subtitle}
          </p>
        )}
        <p className="font-sans text-ui text-ink-2 mt-3">
          <span lang={lang}>{bookCredit(book)}</span>
          {book.publicationYear && <span className="text-ink-3"> · {book.publicationYear}</span>}
        </p>
      </div>
      <div className="col-span-2 lg:col-span-8 lg:col-start-5 min-w-0">
        {abstract && <p className="prose-reading line-clamp-4">{abstract}</p>}
        <Link href={href} className="link-arrow mt-5">
          {moreLabel}
        </Link>
      </div>
    </article>
  );
}
