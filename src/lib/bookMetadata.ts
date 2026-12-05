/**
 * Page metadata and structured data for book pages, shared by the English
 * and Chinese routes so the two cannot drift apart.
 *
 * All scholarly metadata (Highwire Press, Dublin Core, Schema.org) comes
 * from one record built by src/domain/publishing/scholarly.ts from the
 * publication model. Nothing here is set per book.
 */
import type { ResolvedActions } from "@/domain/publishing/availability";
import type { Metadata } from "next";
import type { Book } from "@/data/books";
import { publications } from "@/data/publications";
import { resolveBookSlug } from "@/domain/publishing/selectors";
import {
  buildScholarlyRecord,
  dublinCoreTags,
  highwireTags,
  schemaOrgBook,
  type ScholarlyRecord,
} from "@/domain/publishing/scholarly";
import { pickLocale, type Locale } from "@/lib/locale";
import { localeAlternates, SITE_URL, urlFor } from "@/lib/seo";

/** citation_pdf_url names an authorised PDF download only; an EPUB is not a PDF. */
export function citationPdfHref(actions: ResolvedActions): string | undefined {
  return [actions.primary, ...actions.secondary].find((a) => a?.kind === "download" && a.format === "pdf")?.href;
}

/** The scholarly record of a public book page (undefined for an unknown slug). */
export function scholarlyRecordFor(slug: string): ScholarlyRecord | undefined {
  const page = resolveBookSlug(publications, slug);
  return page ? buildScholarlyRecord(publications, page) : undefined;
}

export function bookMetadata(book: Book, locale: Locale): Metadata {
  const record = scholarlyRecordFor(book.slug);
  const abstract = pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale);
  const url = { pageUrl: urlFor(`/books/${book.slug}`, locale), siteUrl: SITE_URL };

  return {
    title: book.title,
    description: (abstract || book.subtitle || book.title).slice(0, 160),
    alternates: localeAlternates(`/books/${book.slug}`, locale),
    other: record ? { ...highwireTags(record, locale, url), ...dublinCoreTags(record, locale, url) } : {},
  };
}

export function bookJsonLd(book: Book, locale: Locale): Record<string, unknown> {
  const record = scholarlyRecordFor(book.slug);
  if (!record) return {};
  return schemaOrgBook(record, locale, {
    pageUrl: urlFor(`/books/${book.slug}`, locale),
    siteUrl: SITE_URL,
    bookUrl: (slug) => urlFor(`/books/${slug}`, locale),
    forthcoming: book.status !== "Published",
    coverImage: book.coverImage,
  });
}
