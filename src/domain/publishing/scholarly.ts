/**
 * PSG Universal Scholarly Indexing.
 *
 * One record per public book page, derived only from the publication model
 * (work → edition → volume → product). Highwire Press tags, Dublin Core tags
 * and Schema.org data are all generated from this record, so the three can
 * never disagree with each other or with the page. Nothing is set per book in
 * code: a new title gets the same treatment as soon as its records exist.
 *
 * Rules:
 * - Books are described as books (or chapters of books). No journal field
 *   (citation_journal_title, citation_issue…) is ever produced.
 * - Scholarly tags only for a public, published, citation-eligible edition
 *   whose site indexing is not switched off, and only with the minimum
 *   Google Scholar requires: title, at least one author, publication date.
 * - A text is an abstract only when the publisher marked it "scholarly";
 *   anything else is a description.
 * - citation_pdf_url only for a file that passes canPublicDownload.
 * - Google Books, a DOI or a public PDF are never required.
 */
import type {
  AbstractKind,
  BookEdition,
  BookProduct,
  BookTypeId,
  BookVolume,
  BookWork,
  ContributorRole,
  IndexingPolicy,
  Locale,
  LocalizedText,
  ProductFormat,
  PublicationSet,
} from "./types";
import { canPublicDownload, isCitable } from "./permissions";
import { getContributor, getSetProducts, getVolumeProducts, getVolumes } from "./selectors";

export type ScholarlyKind = "book" | "chapter";

export interface ScholarlyCreator {
  name: string;
  role: ContributorRole;
}

export interface ScholarlyIsbn {
  isbn: string;
  format: ProductFormat;
}

/** Each mode is independent of the others. */
export interface IndexingModes {
  /** The bibliographic record is public (every public page). */
  bibliographic: boolean;
  /** A formal scholarly abstract is shown in full on the page. */
  abstractPublic: boolean;
  /** At least one authorised open-access full text (PDF or EPUB). */
  openAccessFullText: boolean;
  /** Offered for sale (now or by pre-order). */
  commercial: boolean;
  /** Distribution is restricted (not for sale or restricted access). */
  restrictedDistribution: boolean;
  /** Distributed through Google Books (publisher's switch). */
  googleBooks: boolean;
  /** Scholarly metadata is emitted on this site's page. */
  siteScholarly: boolean;
}

export type NotIndexedReason =
  | "not-public"
  | "not-published"
  | "not-citation-eligible"
  | "site-indexing-off"
  | "no-creator"
  | "no-date";

export interface ScholarlyRecord {
  kind: ScholarlyKind;
  /** Page slug (/books/{slug}/). */
  slug: string;
  bookType: BookTypeId;
  /** Volume page of a multi-volume work, or the set page itself. */
  multiVolume: "set" | "volume" | undefined;
  title: string;
  subtitle?: string;
  creators: ScholarlyCreator[];
  /** People credited after the author (整理、導讀 …); not citation authors. */
  otherCreators?: ScholarlyCreator[];
  publisher: string;
  placeOfPublication?: string;
  /** Year of publication (published editions only). */
  year?: number;
  /** ISO date (YYYY, YYYY-MM or YYYY-MM-DD) of publication. */
  isoDate?: string;
  /** BCP 47 language of the publication. */
  language: string;
  isbns: ScholarlyIsbn[];
  doi?: string;
  /** Formal abstract only. */
  abstract?: LocalizedText;
  /** The page's descriptive overview when it is not a formal abstract. */
  description?: LocalizedText;
  keywords: string[];
  pages?: number;
  /** Authorised open-access PDF (relative or absolute URL). */
  pdfUrl?: string;
  googleBooksUrl?: string;
  /** Set page of a volume (slug and title). */
  partOf?: { slug: string; title: string };
  /** Volumes of a set page. */
  parts?: { slug: string; title: string }[];
  modes: IndexingModes;
  /** Scholarly tags are emitted only when this is true. */
  indexable: boolean;
  notIndexed: NotIndexedReason[];
  /** For chapters: the book they belong to. */
  inBook?: { title: string; slug: string; isbns: ScholarlyIsbn[] };
  firstPage?: string;
  lastPage?: string;
}

/** Defaults: site indexing on, Google Books off. */
export function resolveIndexingPolicy(edition: BookEdition): Required<Pick<IndexingPolicy, "siteScholarly" | "googleBooks">> & IndexingPolicy {
  return { ...edition.indexing, siteScholarly: edition.indexing?.siteScholarly ?? true, googleBooks: edition.indexing?.googleBooks ?? false };
}

const PRINT_FIRST: ProductFormat[] = ["hardcover", "paperback", "pdf", "epub", "other"];

function hasText(t: LocalizedText | undefined): t is LocalizedText {
  return !!t && Object.values(t).some((v) => !!v?.trim());
}

function credits(set: PublicationSet, work: BookWork): ScholarlyCreator[] {
  const byRole = (role: ContributorRole) =>
    work.contributors
      .filter((c) => c.role === role)
      .sort((a, b) => a.order - b.order)
      .map((c) => ({ name: c.creditedAs ?? getContributor(set, c.contributorId)?.displayName ?? c.contributorId, role }));
  // The same people the page credits: authors, else editors (edited volume).
  const authors = byRole("author");
  return authors.length ? authors : byRole("editor");
}

/** Editors and other contributors of a book that also has authors. */
function otherCredits(set: PublicationSet, work: BookWork): ScholarlyCreator[] {
  if (!work.contributors.some((c) => c.role === "author")) return [];
  return work.contributors
    .filter((c) => c.role !== "author")
    .sort((a, b) => a.order - b.order)
    .map((c) => ({ name: c.creditedAs ?? getContributor(set, c.contributorId)?.displayName ?? c.contributorId, role: c.role }));
}

function isoDate(edition: BookEdition): string | undefined {
  if (edition.publicationStatus !== "published") return undefined;
  if (edition.publicationDate && /^\d{4}(-\d{2}(-\d{2})?)?$/.test(edition.publicationDate)) return edition.publicationDate;
  return edition.publicationYear ? String(edition.publicationYear) : undefined;
}

export interface PageRecords {
  work: BookWork;
  edition: BookEdition;
  /** Absent on the set page of a multi-volume work. */
  volume?: BookVolume;
}

/** The scholarly record of one public book page. */
export function buildScholarlyRecord(set: PublicationSet, page: PageRecords): ScholarlyRecord {
  const { work, edition, volume } = page;
  const products: BookProduct[] = volume ? getVolumeProducts(set, volume.id) : getSetProducts(set, edition.id);
  const volumes = getVolumes(set, edition.id);
  const isSetWork = volumes.length > 1;
  const policy = resolveIndexingPolicy(edition);

  // Same choice of text as the page: the volume's own abstract, else the work's.
  const ownText = volume?.abstract;
  const text = ownText ?? work.abstract;
  const kind: AbstractKind = (ownText ? volume?.abstractKind : work.abstractKind) ?? "descriptive";
  const scholarlyAbstract = kind === "scholarly" && hasText(text) ? text : undefined;

  const creators = credits(set, work);
  const date = isoDate(edition);
  const isbns = products
    .filter((p): p is BookProduct & { isbn: string } => !!p.isbn)
    .sort((a, b) => PRINT_FIRST.indexOf(a.format) - PRINT_FIRST.indexOf(b.format))
    .map((p) => ({ isbn: p.isbn, format: p.format }));
  const pdf = products.find((p) => p.format === "pdf" && canPublicDownload(p, edition));
  const openAccess = products.some((p) => canPublicDownload(p, edition));

  const notIndexed: NotIndexedReason[] = [];
  if (work.visibility !== "public") notIndexed.push("not-public");
  if (edition.publicationStatus !== "published") notIndexed.push("not-published");
  if (!isCitable(edition) && edition.publicationStatus === "published") notIndexed.push("not-citation-eligible");
  if (!policy.siteScholarly) notIndexed.push("site-indexing-off");
  if (creators.length === 0) notIndexed.push("no-creator");
  if (edition.publicationStatus === "published" && !date) notIndexed.push("no-date");
  const indexable = notIndexed.length === 0;

  const doi = (edition.doi ?? products.find((p) => p.doi)?.doi)?.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "");

  return {
    kind: "book",
    slug: volume?.slug ?? work.slug,
    bookType: work.bookType,
    multiVolume: isSetWork ? (volume ? "volume" : "set") : undefined,
    title: volume?.title ?? work.title,
    subtitle: work.subtitle,
    creators,
    otherCreators: otherCredits(set, work),
    publisher: edition.publisher,
    placeOfPublication: edition.placeOfPublication,
    year: edition.publicationStatus === "published" ? edition.publicationYear ?? (date ? Number(date.slice(0, 4)) : undefined) : undefined,
    isoDate: date,
    language: edition.language,
    isbns,
    doi: doi || undefined,
    abstract: scholarlyAbstract,
    description: !scholarlyAbstract && hasText(text) ? text : undefined,
    keywords: work.subjectIds.map((id) => set.subjects.find((s) => s.id === id)?.label.en ?? id),
    pages: volume?.pages,
    pdfUrl: pdf?.download?.url,
    googleBooksUrl: policy.googleBooks ? policy.googleBooksUrl : undefined,
    partOf: isSetWork && volume && !volumes.some((v) => v.slug === work.slug) ? { slug: work.slug, title: work.title } : undefined,
    parts: isSetWork && !volume ? volumes.map((v) => ({ slug: v.slug, title: v.title ?? work.title })) : undefined,
    modes: {
      bibliographic: work.visibility === "public",
      abstractPublic: work.visibility === "public" && !!scholarlyAbstract,
      openAccessFullText: openAccess,
      commercial: products.some(
        (p) => p.accessModel === "commercial" || ((p.availability === "available" || p.availability === "preorder") && p.accessModel !== "open-access"),
      ),
      restrictedDistribution: products.some((p) => p.accessModel === "restricted" || p.availability === "not-for-sale"),
      googleBooks: policy.googleBooks,
      siteScholarly: indexable,
    },
    indexable,
    notIndexed,
  };
}

export interface ChapterInput {
  /** Page slug of the chapter's own page. */
  slug: string;
  title: string;
  /** Chapter authors as printed; falls back to the book's creators. */
  creators?: ScholarlyCreator[];
  firstPage?: string;
  lastPage?: string;
  abstract?: LocalizedText;
  abstractKind?: AbstractKind;
}

/**
 * A chapter published as its own scholarly item, inside a book. It inherits
 * the book's publication facts and indexing decision; it is never a journal
 * article. (No chapter has its own page yet; this is the record such a page
 * would use.)
 */
export function buildChapterRecord(book: ScholarlyRecord, chapter: ChapterInput): ScholarlyRecord {
  const scholarly = chapter.abstractKind === "scholarly" && hasText(chapter.abstract) ? chapter.abstract : undefined;
  const creators = chapter.creators?.length ? chapter.creators : book.creators;
  const notIndexed = [...book.notIndexed.filter((r) => r !== "no-creator"), ...(creators.length ? [] : ["no-creator" as const])];
  return {
    ...book,
    kind: "chapter",
    slug: chapter.slug,
    title: chapter.title,
    subtitle: undefined,
    creators,
    abstract: scholarly,
    description: scholarly ? undefined : chapter.abstract,
    pages: undefined,
    parts: undefined,
    partOf: undefined,
    inBook: { title: fullTitle(book), slug: book.slug, isbns: book.isbns },
    firstPage: chapter.firstPage,
    lastPage: chapter.lastPage,
    modes: { ...book.modes, abstractPublic: book.modes.bibliographic && !!scholarly, siteScholarly: notIndexed.length === 0 },
    indexable: notIndexed.length === 0,
    notIndexed,
  };
}

export function fullTitle(r: Pick<ScholarlyRecord, "title" | "subtitle">): string {
  return r.subtitle ? `${r.title}: ${r.subtitle}` : r.title;
}

function textFor(t: LocalizedText | undefined, locale: Locale): string | undefined {
  // Same fallback as the page (pickLocale): the locale's text, else English.
  if (!t) return undefined;
  return (locale !== "en" && t[locale]) || t.en || undefined;
}

export interface UrlContext {
  /** Absolute URL of the page being rendered (its own locale). */
  pageUrl: string;
  /** Site origin, for same-site paths. */
  siteUrl: string;
}

const abs = (url: string, siteUrl: string) => (url.startsWith("/") ? `${siteUrl}${url}` : url);

/** "2026-03-01" → "2026/03/01", as Google Scholar's guidelines write dates. */
function scholarDate(iso: string): string {
  return iso.replace(/-/g, "/");
}

export type MetaTags = Record<string, string | string[]>;

/** Highwire Press (citation_*) tags. Empty when the record is not indexable. */
export function highwireTags(r: ScholarlyRecord, locale: Locale, url: UrlContext): MetaTags {
  if (!r.indexable || !r.isoDate) return {};
  const t: MetaTags = {
    citation_title: r.kind === "chapter" ? r.title : fullTitle(r),
    citation_author: r.creators.map((c) => c.name),
    citation_publication_date: scholarDate(r.isoDate),
    citation_publisher: r.publisher,
    citation_language: r.language.split("-")[0],
  };
  if (r.kind === "chapter" && r.inBook) {
    t.citation_inbook_title = r.inBook.title;
    if (r.firstPage) t.citation_firstpage = r.firstPage;
    if (r.lastPage) t.citation_lastpage = r.lastPage;
  }
  const isbns = r.kind === "chapter" ? r.inBook?.isbns ?? [] : r.isbns;
  if (isbns.length) t.citation_isbn = isbns.map((i) => i.isbn);
  if (r.doi) t.citation_doi = r.doi;
  if (r.abstract) t.citation_abstract_html_url = url.pageUrl;
  if (r.keywords.length) t.citation_keywords = r.keywords;
  if (r.pdfUrl) t.citation_pdf_url = abs(r.pdfUrl, url.siteUrl);
  if (r.modes.openAccessFullText) t.citation_fulltext_world_readable = "yes";
  void locale;
  return t;
}

/** Dublin Core (DC.* / dcterms.*) tags. Empty when the record is not indexable. */
export function dublinCoreTags(r: ScholarlyRecord, locale: Locale, url: UrlContext): MetaTags {
  if (!r.indexable || !r.isoDate) return {};
  const shown = textFor(r.abstract ?? r.description, locale);
  const abstract = textFor(r.abstract, locale);
  const identifiers = [
    ...r.isbns.map((i) => `urn:isbn:${i.isbn.replace(/[^0-9Xx]/g, "")}`),
    ...(r.doi ? [`https://doi.org/${r.doi}`] : []),
  ];
  return {
    "DC.title": r.kind === "chapter" ? r.title : fullTitle(r),
    "DC.creator": r.creators.map((c) => c.name),
    ...(r.otherCreators?.length ? { "DC.contributor": r.otherCreators.map((c) => c.name) } : {}),
    "DC.publisher": r.publisher,
    "DC.date": r.isoDate,
    "DC.language": r.language,
    "DC.type": ["Text", r.kind === "chapter" ? "Book chapter" : "Book"],
    ...(identifiers.length ? { "DC.identifier": identifiers } : {}),
    ...(r.inBook ? { "DC.relation.ispartof": r.inBook.title } : {}),
    ...(shown ? { "DC.description": shown } : {}),
    ...(abstract ? { "dcterms.abstract": abstract } : {}),
    ...(r.pdfUrl ? { "DC.relation": abs(r.pdfUrl, url.siteUrl) } : {}),
  };
}

const SCHEMA_FORMAT: Record<ProductFormat, string | undefined> = {
  hardcover: "https://schema.org/Hardcover",
  paperback: "https://schema.org/Paperback",
  pdf: "https://schema.org/EBook",
  epub: "https://schema.org/EBook",
  other: undefined,
};

export interface SchemaContext extends UrlContext {
  /** Absolute URL of another book page in the same locale. */
  bookUrl: (slug: string) => string;
  /** Status of the edition, for creativeWorkStatus. */
  forthcoming: boolean;
  coverImage?: string;
}

/**
 * Schema.org Book (or Chapter). Emitted for every public page, also for a
 * forthcoming title (as creativeWorkStatus "Forthcoming", without date or
 * ISBN). "abstract" only for a formal abstract; otherwise "description".
 */
export function schemaOrgBook(r: ScholarlyRecord, locale: Locale, ctx: SchemaContext): Record<string, unknown> {
  const roleKey = r.creators.some((c) => c.role === "author") || r.creators.length === 0 ? "author" : "editor";
  const abstract = textFor(r.abstract, locale);
  const description = textFor(r.description, locale);
  const published = !ctx.forthcoming;
  const isbns = published ? r.isbns : [];
  return {
    "@context": "https://schema.org",
    "@type": r.kind === "chapter" ? "Chapter" : "Book",
    name: r.title,
    ...(r.subtitle ? { alternateName: r.subtitle } : {}),
    [roleKey]: r.creators.map((c) => ({ "@type": "Person", name: c.name })),
    ...(r.otherCreators?.length
      ? { [roleKey === "author" ? "editor" : "contributor"]: r.otherCreators.map((c) => ({ "@type": "Person", name: c.name })) }
      : {}),
    publisher: { "@type": "Organization", name: r.publisher },
    ...(published ? (r.isoDate ? { datePublished: r.isoDate } : {}) : { creativeWorkStatus: "Forthcoming" }),
    inLanguage: r.language,
    ...(isbns.length ? { isbn: isbns[0].isbn } : {}),
    ...(isbns.length > 1
      ? {
          workExample: isbns.map((i) => ({
            "@type": "Book",
            isbn: i.isbn,
            ...(SCHEMA_FORMAT[i.format] ? { bookFormat: SCHEMA_FORMAT[i.format] } : {}),
          })),
        }
      : {}),
    ...(r.doi ? { sameAs: `https://doi.org/${r.doi}` } : {}),
    ...(r.pages ? { numberOfPages: r.pages } : {}),
    ...(ctx.coverImage ? { image: abs(ctx.coverImage, ctx.siteUrl) } : {}),
    url: ctx.pageUrl,
    ...(abstract ? { abstract } : {}),
    ...(description ? { description } : {}),
    ...(r.keywords.length ? { keywords: r.keywords.join(", ") } : {}),
    ...(r.modes.openAccessFullText ? { isAccessibleForFree: true } : {}),
    ...(r.parts?.length ? { hasPart: r.parts.map((p) => ({ "@type": "Book", name: p.title, url: ctx.bookUrl(p.slug) })) } : {}),
    ...(r.partOf ? { isPartOf: { "@type": "Book", name: r.partOf.title, url: ctx.bookUrl(r.partOf.slug) } } : {}),
    ...(r.inBook ? { isPartOf: { "@type": "Book", name: r.inBook.title, url: ctx.bookUrl(r.inBook.slug) } } : {}),
    ...(r.kind === "chapter" && r.firstPage ? { pageStart: r.firstPage } : {}),
    ...(r.kind === "chapter" && r.lastPage ? { pageEnd: r.lastPage } : {}),
  };
}
