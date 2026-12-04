/** Page metadata and structured data for series pages (both routes). */
import type { Metadata } from "next";
import type { BookSeries } from "@/data/series";
import { getSeriesBooks } from "@/data/books";
import type { Locale } from "@/lib/locale";
import { localeAlternates, urlFor } from "@/lib/seo";

export function seriesMetadata(s: BookSeries, locale: Locale): Metadata {
  return {
    title: s.title[locale],
    description: s.scope[locale].slice(0, 160),
    alternates: localeAlternates(`/book-series/${s.id}`, locale),
  };
}

/** Schema.org BookSeries with its published parts (none are invented). */
export function seriesJsonLd(s: BookSeries, locale: Locale): Record<string, unknown> {
  const parts = getSeriesBooks(s.id);
  return {
    "@context": "https://schema.org",
    "@type": "BookSeries",
    name: s.title[locale],
    description: s.scope[locale],
    url: urlFor(`/book-series/${s.id}`, locale),
    publisher: { "@type": "Organization", name: "Panorama Scholarly Group Limited" },
    ...(parts.length ? { hasPart: parts.map((b) => ({ "@type": "Book", name: b.title, url: urlFor(`/books/${b.slug}`, locale) })) } : {}),
  };
}
