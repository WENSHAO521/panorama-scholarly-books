import { publications } from "@/data/publications";
import { toLegacyBooks, toLegacySetBooks } from "@/domain/publishing/migration";

﻿export type BookType =
  | "Monograph"
  | "Edited Volume"
  | "Textbook"
  | "Research Report"
  | "Conference Proceedings"
  | "Open Access";

export type BookStatus = "Published" | "Forthcoming";

export interface AuthorBio {
  name: string;
  bio: string;
  bioZh?: string;
  bioZhHans?: string;
}

/** Whether a record is a real publication or a development/test fixture. */
export type RecordType = "production" | "fixture";

/** Whether a record may appear on the public site. */
export type Visibility = "public" | "draft" | "hidden";

export interface Book {
  recordType: RecordType;
  visibility: Visibility;
  /** Links back to the publication model (set by the legacy adapter). */
  workId?: string;
  editionId?: string;
  volumeId?: string;
  slug: string;
  title: string;
  subtitle?: string;
  authors: string[];
  editors: string[];
  isEdited: boolean;
  publisher: string;
  placeOfPublication: string;
  /** Actual year once published, else the announced year. Absent when no
      year has been announced; never a placeholder. */
  publicationYear?: number;
  /** Empty until an ISBN is assigned (forthcoming titles); hidden when empty. */
  isbn: string;
  eisbn?: string;
  doi?: string;
  language: string;
  /** Omitted until the page extent is final. */
  pages?: number;
  format: string[];
  subjectArea: string[];
  bookType: BookType;
  status: BookStatus;
  abstract: string;
  abstractZh?: string;
  abstractZhHans?: string;
  tableOfContents: string[];
  tableOfContentsZh?: string[];
  tableOfContentsZhHans?: string[];
  authorBio: AuthorBio[];
  hasSampleChapter: boolean;
  coverTone: "white" | "light" | "medium";
  coverImage?: string;
  /** English rendering of a non-English title, shown on English pages. */
  titleTranslation?: string;
  /** Public file URLs. Only set when the file actually exists and the
      licence allows open download — the page shows download actions only then. */
  pdfUrl?: string;
  epubUrl?: string;
  /** Intrinsic pixel size of coverImage — reserves layout space, never crops. */
  coverSize?: [number, number];
  /** May this record be offered as a citable scholarly publication
      (Highwire citation_* tags, JSON-LD)? Independent of recordType and
      visibility: a real record can be public but not (yet) citable. */
  citationEligible?: boolean;
  license: "All Rights Reserved" | "CC BY-NC-ND 4.0" | "Restricted — Not for Sale";
  /** Set page of a multi-volume work: the slugs of its volume pages, in order. */
  volumeSlugs?: string[];
}

/**
 * Legacy flat records, one per book page, derived from the publication
 * model in src/data/publications/ (the single source of truth). Edit the
 * publication records there, never here.
 */
export const books: Book[] = toLegacyBooks(publications);

// ─── Public catalogue ───────────────────────────────────────────────────────
// Single source for every public surface: catalogue pages, search, authors,
// series, related titles and the sitemap. Only real records the publisher
// has made public are included. There is no switch to show fixtures.
export function isPublicRecord(book: Book): boolean {
  return book.recordType === "production" && book.visibility === "public";
}

// Published first, then newest, then by title.
export const catalogue: Book[] = books.filter(isPublicRecord).sort((a, b) => {
  if (a.status !== b.status) return a.status === "Published" ? -1 : 1;
  return (b.publicationYear ?? 0) - (a.publicationYear ?? 0) || a.title.localeCompare(b.title);
});

/** Set pages of multi-volume works (/books/{work slug}/). */
export const setBooks: Book[] = toLegacySetBooks(publications).filter(isPublicRecord);

/** Every public book page: volume pages and set pages. */
export const bookPages: Book[] = [...catalogue, ...setBooks];

/**
 * The catalogue as readers browse it: one item per work. A multi-volume
 * work appears once, as its set page, where its first volume would be.
 */
export const shelf: Book[] = (() => {
  const setByWork = new Map(setBooks.map((b) => [b.workId, b]));
  const seen = new Set<string>();
  const out: Book[] = [];
  for (const b of catalogue) {
    const set = b.workId ? setByWork.get(b.workId) : undefined;
    if (set && set.volumeSlugs?.includes(b.slug)) {
      if (!seen.has(set.slug)) out.push(set);
      seen.add(set.slug);
    } else out.push(b);
  }
  return out;
})();

export function getBookBySlug(slug: string): Book | undefined {
  return bookPages.find((b) => b.slug === slug);
}

/** The record a work is browsed as (its set page, or its single volume). */
export function getShelfBook(workId: string): Book | undefined {
  return shelf.find((b) => b.workId === workId);
}

/**
 * The page a homepage feature points at: the configured volume, else the
 * configured edition's set page or its first volume, else the work's shelf
 * record. Never a record from a different edition than the one configured.
 */
type FeatureRef = { work: { id: string }; edition?: { id: string }; volume?: { slug: string } };

/** Pure resolver over given record lists, so it can be tested on fixtures. */
export function resolveFeatureBook(records: { sets: Book[]; volumes: Book[]; shelf: Book[] }, sel: FeatureRef): Book | undefined {
  if (sel.volume) {
    const slug = sel.volume.slug;
    return records.volumes.find((b) => b.slug === slug) ?? records.sets.find((b) => b.slug === slug);
  }
  if (sel.edition) {
    const id = sel.edition.id;
    return records.sets.find((b) => b.editionId === id) ?? records.volumes.find((b) => b.editionId === id);
  }
  return records.shelf.find((b) => b.workId === sel.work.id);
}

export function getFeatureBook(sel: FeatureRef): Book | undefined {
  return resolveFeatureBook({ sets: setBooks, volumes: catalogue, shelf }, sel);
}

/** Works filed in a series, as browsed (one record per work). */
export function getSeriesBooks(seriesId: string): Book[] {
  const ids = new Set(publications.works.filter((w) => w.seriesId === seriesId && w.visibility === "public").map((w) => w.id));
  return shelf.filter((b) => b.workId && ids.has(b.workId));
}

/** Series id of the work a page belongs to. */
export function getBookSeriesId(book: Book): string | undefined {
  return publications.works.find((w) => w.id === book.workId)?.seriesId;
}

/** Volume records of a set page, in volume order. */
export function getSetVolumes(set: Book): Book[] {
  return (set.volumeSlugs ?? []).map((s) => catalogue.find((b) => b.slug === s)).filter((b): b is Book => !!b);
}

export function getRelatedBooks(book: Book, limit = 3): Book[] {
  const subjects = new Set(book.subjectArea);
  return shelf
    .filter((b) => b.slug !== book.slug && (!book.workId || b.workId !== book.workId))
    .map((b) => ({ b, score: b.subjectArea.filter((s) => subjects.has(s)).length + (b.bookType === book.bookType ? 0.5 : 0) }))
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map(({ b }) => b);
}

export function bookCredit(book: Book): string {
  return (book.isEdited ? book.editors : book.authors).join(", ");
}

// Latin-script forms of CJK contributor names, taken from the published
// author biographies. Shown alongside the original on English pages.
export const nameRomanizations: Record<string, string> = Object.fromEntries(
  publications.contributors
    .filter((c) => c.romanizedName && c.romanizedName !== c.displayName)
    .map((c) => [c.displayName, c.romanizedName!]),
);

// BCP 47 tag for the language a book is written in, so titles and abstracts
// get correct glyphs, hyphenation and screen-reader pronunciation.
export function bookLangTag(book: Book): string {
  if (book.language === "Chinese (Simplified)") return "zh-Hans";
  if (book.language === "Chinese (Traditional)") return "zh-Hant";
  if (book.language === "German") return "de";
  return "en";
}

export function getBooksByType(type: BookType | "All" | "Forthcoming"): Book[] {
  if (type === "All") return catalogue;
  if (type === "Forthcoming") return catalogue.filter((b) => b.status === "Forthcoming");
  return catalogue.filter((b) => b.bookType === type);
}

export interface AuthorSummary {
  name: string;
  slug: string;
  bio?: string;
  bioZh?: string;
  bioZhHans?: string;
  books: Book[];
}

// Slugs are kept ASCII-only, even for CJK names — this Next.js version has
// a static-export bug where a raw non-ASCII generateStaticParams() value
// doesn't reliably match back up with the params the page component
// receives at render time, silently producing a notFound() page instead of
// the real one. Encoding non-ASCII characters as \uXXXX code points sidesteps
// it entirely while staying stable and human-traceable.
export function slugifyName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, ""); // strip combining accents from Latin names

  return Array.from(cleaned)
    .map((ch) =>
      /[a-z0-9]/.test(ch) ? ch : /[\s._]/.test(ch) ? "-" : `-u${ch.codePointAt(0)!.toString(16)}-`
    )
    .join("")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Author pages are built from the public catalogue only, so a draft or
// hidden manuscript never exposes its contributors.
export function getAllAuthors(): AuthorSummary[] {
  const bySlug = new Map<string, AuthorSummary>();
  for (const book of catalogue) {
    const names = book.isEdited ? book.editors : book.authors;
    for (const name of names) {
      const slug = slugifyName(name);
      const authorBio = book.authorBio.find((b) => b.name === name);
      const bio = authorBio?.bio;
      const bioZh = authorBio?.bioZh;
      const bioZhHans = authorBio?.bioZhHans;
      const existing = bySlug.get(slug);
      if (existing) {
        existing.books.push(book);
        if (!existing.bio && bio) existing.bio = bio;
        if (!existing.bioZh && bioZh) existing.bioZh = bioZh;
        if (!existing.bioZhHans && bioZhHans) existing.bioZhHans = bioZhHans;
      } else {
        bySlug.set(slug, { name, slug, bio, bioZh, bioZhHans, books: [book] });
      }
    }
  }
  return Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function getAuthorBySlug(slug: string): AuthorSummary | undefined {
  return getAllAuthors().find((a) => a.slug === slug);
}
