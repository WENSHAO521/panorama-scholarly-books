/**
 * Page metadata and structured data for book pages, shared by the English
 * and Chinese routes so the two cannot drift apart.
 *
 * Scholarly metadata is emitted only for what is true:
 * - Highwire citation_* tags only for citable (published, citation-eligible)
 *   editions; a forthcoming title is never presented to Google Scholar as
 *   published.
 * - JSON-LD for a forthcoming title carries no publication date or ISBN.
 * - citation_pdf_url only for an authorised public download.
 */
import type { ResolvedActions } from "@/domain/publishing/availability";
import type { Metadata } from "next";
import type { Book } from "@/data/books";
import { bookLangTag, getSetVolumes } from "@/data/books";
import { getBookPageModel, getVolumeNav } from "@/lib/catalogue";
import { pickLocale, type Locale } from "@/lib/locale";
import { localeAlternates, SITE_URL, urlFor } from "@/lib/seo";

const PUBLISHER = "Panorama Scholarly Group Limited";

/** ISO 639-1 code for citation_language. */
function iso639(book: Book): string {
  return bookLangTag(book).split("-")[0];
}

function citationNames(book: Book) {
  return book.isEdited ? book.editors : book.authors;
}

/** citation_pdf_url names an authorised PDF download only; an EPUB is not a PDF. */
export function citationPdfHref(actions: ResolvedActions): string | undefined {
  return [actions.primary, ...actions.secondary].find((a) => a?.kind === "download" && a.format === "pdf")?.href;
}

export function bookMetadata(book: Book, locale: Locale): Metadata {
  const model = getBookPageModel(book.slug);
  const citable = model?.actions.citable ?? false;
  const download = model ? citationPdfHref(model.actions) : undefined;
  const abstract = pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale);
  const pageUrl = urlFor(`/books/${book.slug}`, "en");
  const isOpenAccess = model?.products.some((p) => p.accessModel === "open-access") ?? false;

  return {
    title: book.title,
    description: (abstract || book.subtitle || book.title).slice(0, 160),
    alternates: localeAlternates(`/books/${book.slug}`, locale),
    other: citable
      ? {
          citation_title: book.title + (book.subtitle ? `: ${book.subtitle}` : ""),
          citation_author: citationNames(book),
          ...(book.publicationYear ? { citation_publication_date: String(book.publicationYear) } : {}),
          citation_publisher: PUBLISHER,
          citation_language: iso639(book),
          ...(/^\d/.test(book.isbn) ? { citation_isbn: book.isbn } : {}),
          citation_abstract_html_url: pageUrl,
          ...(book.doi ? { citation_doi: book.doi } : {}),
          ...(book.subjectArea.length ? { citation_keywords: book.subjectArea } : {}),
          ...(download ? { citation_pdf_url: download.startsWith("/") ? `${SITE_URL}${download}` : download } : {}),
          ...(isOpenAccess ? { citation_fulltext_world_readable: "yes" } : {}),
        }
      : {},
  };
}

export function bookJsonLd(book: Book, locale: Locale): Record<string, unknown> {
  const model = getBookPageModel(book.slug);
  const published = book.status === "Published";
  const abstract = pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale);
  const nav = getVolumeNav(book.slug);
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    ...(book.subtitle ? { alternateName: book.subtitle } : {}),
    [book.isEdited ? "editor" : "author"]: citationNames(book).map((name) => ({ "@type": "Person", name })),
    publisher: { "@type": "Organization", name: PUBLISHER },
    ...(published ? (book.publicationYear ? { datePublished: String(book.publicationYear) } : {}) : { creativeWorkStatus: "Forthcoming" }),
    inLanguage: bookLangTag(book),
    ...(published && /^\d/.test(book.isbn) ? { isbn: book.isbn } : {}),
    ...(book.doi ? { sameAs: `https://doi.org/${book.doi}` } : {}),
    ...(model?.volume?.pages ? { numberOfPages: model.volume.pages } : {}),
    ...(book.coverImage ? { image: book.coverImage.startsWith("/") ? `${SITE_URL}${book.coverImage}` : book.coverImage } : {}),
    url: urlFor(`/books/${book.slug}`, locale),
    ...(abstract ? { abstract } : {}),
    // A set and its volumes are linked both ways; each keeps its own page.
    ...(book.volumeSlugs?.length
      ? { hasPart: getSetVolumes(book).map((v) => ({ "@type": "Book", name: v.title, url: urlFor(`/books/${v.slug}`, locale) })) }
      : {}),
    ...(nav?.setSlug && nav.currentId
      ? { isPartOf: { "@type": "Book", name: nav.setTitle, url: urlFor(`/books/${nav.setSlug}`, locale) } }
      : {}),
  };
}
