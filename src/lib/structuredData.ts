/** Breadcrumb and Person structured data for book, series and author pages. */
import type { Locale } from "@/lib/locale";
import { urlFor } from "@/lib/seo";
import type { Book } from "@/data/books";
import { getVolumeNav } from "@/lib/catalogue";
import type { AuthorSummary } from "@/data/authors";
import type { BookSeries } from "@/data/series";

const L = {
  home: { en: "Home", "zh-Hant": "首頁", "zh-Hans": "首页" },
  books: { en: "Books", "zh-Hant": "書目", "zh-Hans": "书目" },
  series: { en: "Book series", "zh-Hant": "書系", "zh-Hans": "书系" },
  authors: { en: "Authors", "zh-Hant": "作者", "zh-Hans": "作者" },
} as const;

export interface Crumb {
  name: string;
  route: string;
}

export function breadcrumbJsonLd(trail: Crumb[], locale: Locale): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: urlFor(c.route, locale) })),
  };
}

/** Home › Books › [set, for a volume that has a set page] › this page. */
export function bookBreadcrumb(book: Book, locale: Locale): Record<string, unknown> {
  const nav = getVolumeNav(book.slug);
  const set = nav?.setSlug && nav.setSlug !== book.slug ? { name: nav.setTitle, route: `/books/${nav.setSlug}` } : undefined;
  return breadcrumbJsonLd(
    [
      { name: L.home[locale], route: "" },
      { name: L.books[locale], route: "/books" },
      ...(set ? [set] : []),
      { name: book.title, route: `/books/${book.slug}` },
    ],
    locale,
  );
}

export function seriesBreadcrumb(s: BookSeries, locale: Locale): Record<string, unknown> {
  return breadcrumbJsonLd(
    [
      { name: L.home[locale], route: "" },
      { name: L.series[locale], route: "/book-series" },
      { name: s.title[locale], route: `/book-series/${s.id}` },
    ],
    locale,
  );
}

export function authorBreadcrumb(a: AuthorSummary, locale: Locale): Record<string, unknown> {
  return breadcrumbJsonLd(
    [
      { name: L.home[locale], route: "" },
      { name: L.authors[locale], route: "/authors" },
      { name: a.localizedNames?.[locale] ?? a.name, route: `/authors/${a.slug}` },
    ],
    locale,
  );
}

/** Schema.org Person: only recorded facts; ORCID becomes sameAs. */
export function personJsonLd(a: AuthorSummary, locale: Locale): Record<string, unknown> {
  const bio = locale === "zh-Hant" ? a.bioZh : locale === "zh-Hans" ? a.bioZhHans : a.bio;
  const affiliation = a.affiliation?.[locale] ?? a.affiliation?.en;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: a.localizedNames?.[locale] ?? a.name,
    ...(a.romanizedName && a.romanizedName !== a.name ? { alternateName: a.romanizedName } : {}),
    url: urlFor(`/authors/${a.slug}`, locale),
    ...(bio ? { description: bio } : {}),
    ...(affiliation ? { affiliation: { "@type": "Organization", name: affiliation } } : {}),
    ...(a.orcid ? { sameAs: [`https://orcid.org/${a.orcid}`] } : {}),
  };
}
