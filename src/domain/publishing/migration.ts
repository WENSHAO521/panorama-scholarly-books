/**
 * Legacy Book Adapter.
 *
 * Existing pages and components read the flat `Book` shape. Until each of
 * them is migrated, this adapter derives one `Book` per book page (one per
 * volume) from the publication model. It is a pure function: running it
 * again yields the same records, never duplicates.
 *
 * The adapter must reproduce the pre-migration records exactly; see
 * tests/unit/legacy-adapter.test.ts and tests/baseline/legacy-books.json.
 */
import type { Book, BookType } from "@/data/books";
import type {
  BookEdition,
  BookProduct,
  BookVolume,
  BookWork,
  BookTypeId,
  ContributorCredit,
  LocalizedText,
  ProductFormat,
  PublicationSet,
  TocNode,
  TocNodeType,
} from "./types";
import { editionYear, getContributor, getPrimaryEdition, getSetProducts, getVolumeProducts, getVolumes } from "./selectors";
import { canPublicDownload } from "./permissions";

const LEGACY_BOOK_TYPE: Record<BookTypeId, BookType> = {
  monograph: "Monograph",
  "essay-collection": "Essay Collection",
  "edited-volume": "Edited Volume",
  textbook: "Textbook",
  "reference-work": "Reference Work",
  "research-report": "Research Report",
  "conference-proceedings": "Conference Proceedings",
};

const LEGACY_FORMAT: Record<ProductFormat, string> = {
  hardcover: "Hardcover",
  paperback: "Paperback",
  pdf: "PDF eBook",
  epub: "EPUB",
  other: "Other",
};

const LEGACY_LANGUAGE: Record<string, string> = {
  en: "English",
  "zh-Hans": "Chinese (Simplified)",
  "zh-Hant": "Chinese (Traditional)",
  de: "German",
};

const PRINT: ProductFormat[] = ["hardcover", "paperback"];
const DIGITAL: ProductFormat[] = ["pdf", "epub"];

function creditedNames(set: PublicationSet, credits: ContributorCredit[], role: ContributorCredit["role"]): string[] {
  return credits
    .filter((c) => c.role === role)
    .sort((a, b) => a.order - b.order)
    .map((c) => c.creditedAs ?? getContributor(set, c.contributorId)?.displayName ?? c.contributorId);
}

function flattenToc(nodes: TocNode[]): TocNode[] {
  return nodes.flatMap((n) => [n, ...flattenToc(n.children ?? [])]);
}

/** One string list per locale, as the legacy fields expect. */
function legacyToc(nodes: TocNode[] | undefined, bookLanguage: string) {
  const flat = flattenToc(nodes ?? []);
  const forLocale = (loc: "en" | "zh-Hant" | "zh-Hans"): string[] | undefined => {
    if (flat.length === 0) return undefined;
    if (bookLanguage === loc) return flat.map((n) => n.title);
    const list = flat.map((n) => n.titleTranslations?.[loc]);
    return list.every((x): x is string => !!x) ? list : undefined;
  };
  return {
    tableOfContents: forLocale("en") ?? flat.map((n) => n.title),
    tableOfContentsZh: forLocale("zh-Hant"),
    tableOfContentsZhHans: forLocale("zh-Hans"),
  };
}

/** Bare DOI ("10.x/Y"), whatever resolver prefix it was entered with.
    Case is kept as registered (DOIs are case-insensitive, but the official
    form is shown as entered). */
function normalizeOptionalDoi(doi: string | undefined): string | undefined {
  return doi ? doi.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "") : undefined;
}

function pickText(t: LocalizedText | undefined) {
  return { en: t?.en, zhHant: t?.["zh-Hant"], zhHans: t?.["zh-Hans"] };
}

function compact<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

function legacyRecord(set: PublicationSet, work: BookWork, edition: BookEdition, volume: BookVolume | undefined, products: BookProduct[]): Book {
  const print = products.find((p) => PRINT.includes(p.format));
  const digital = products.find((p) => DIGITAL.includes(p.format) && p.isbn);
  const authors = creditedNames(set, work.contributors, "author");
  const editors = creditedNames(set, work.contributors, "editor");
  const isEdited = editors.length > 0 && authors.length === 0;
  const abstract = pickText(volume?.abstract ?? work.abstract);
  // On a book with an author, editors are credited after the author with
  // what they did (整理、導讀), and get a biography entry with that role.
  const roleText = (c: ContributorCredit) => c.roleNote?.[edition.language as "en" | "zh-Hant" | "zh-Hans"] ?? c.roleNote?.en ?? c.role;
  const others = isEdited || authors.length === 0
    ? []
    : work.contributors.filter((c) => c.role !== "author").sort((a, b) => a.order - b.order);
  const nameOf = (c: ContributorCredit) => c.creditedAs ?? getContributor(set, c.contributorId)?.displayName ?? c.contributorId;
  const otherCredits = others.map((c) => ({ name: nameOf(c), role: roleText(c) }));
  const bioNames = new Map(
    work.contributors
      .filter((c) => c.role === (isEdited ? "editor" : "author"))
      .sort((a, b) => a.order - b.order)
      .map((c) => [c.contributorId, nameOf(c)]),
  );
  const roleById = new Map(others.map((c) => [c.contributorId, roleText(c)]));
  for (const c of others) bioNames.set(c.contributorId, nameOf(c));
  const authorBio = [...bioNames]
    .map(([id, name]) => ({ name, role: roleById.get(id), bio: getContributor(set, id)?.biography }))
    // A Chinese-only biography is kept as written (no English is invented).
    .filter((x) => x.bio?.en ?? x.bio?.["zh-Hant"] ?? x.bio?.["zh-Hans"])
    .map(({ name, role, bio }) => compact({ name, role, bio: (bio!.en ?? bio!["zh-Hant"] ?? bio!["zh-Hans"])!, bioZh: bio!["zh-Hant"], bioZhHans: bio!["zh-Hans"] }));
  const formats = products.map((p) => LEGACY_FORMAT[p.format]);
  if (products.some((p) => p.accessModel === "open-access")) formats.push("Open Access");
  const download = (f: ProductFormat) => products.find((p) => p.format === f && canPublicDownload(p, edition))?.download?.url;
  const cover = volume ?? getVolumes(set, edition.id)[0];

  return compact<Book>({
    recordType: work.recordType,
    visibility: work.visibility,
    workId: work.id,
    editionId: edition.id,
    volumeId: volume?.id,
    slug: volume?.slug ?? work.slug,
    title: volume?.title ?? work.title,
    titleTranslation: volume?.titleTranslations?.en ?? work.titleTranslations?.en,
    subtitle: work.subtitle,
    authors,
    editors,
    otherCredits: otherCredits.length ? otherCredits : undefined,
    isEdited,
    publisher: edition.publisher,
    placeOfPublication: edition.placeOfPublication ?? "",
    publicationYear: editionYear(edition),
    isbn: print?.isbn ?? "",
    eisbn: digital?.isbn,
    doi: normalizeOptionalDoi(edition.doi ?? products.find((p) => p.doi)?.doi),
    language: LEGACY_LANGUAGE[edition.language] ?? edition.language,
    pages: volume?.pages,
    format: formats,
    subjectArea: work.subjectIds.map((id) => set.subjects.find((s) => s.id === id)?.label.en ?? id),
    bookType: LEGACY_BOOK_TYPE[work.bookType],
    status: edition.publicationStatus === "published" ? "Published" : "Forthcoming",
    abstract: abstract.en ?? "",
    abstractZh: abstract.zhHant,
    abstractZhHans: abstract.zhHans,
    ...legacyToc(volume?.tableOfContents, edition.language),
    authorBio,
    hasSampleChapter: volume?.sampleChapterOnRequest ?? false,
    coverTone: cover?.coverTone ?? "white",
    coverImage: cover?.coverImage,
    coverSize: cover?.coverSize,
    citationEligible: edition.citationEligible,
    // An open-access product's licence governs the downloadable text,
    // so it wins over a print product's all-rights-reserved notice.
    license: (products.find((p) => p.accessModel === "open-access" && p.license) ?? print ?? products[0])?.license ?? "All Rights Reserved",
    pdfUrl: download("pdf"),
    epubUrl: download("epub"),
  });
}

export function toLegacyBooks(set: PublicationSet): Book[] {
  const books: Book[] = [];
  for (const work of set.works) {
    for (const edition of set.editions.filter((e) => e.workId === work.id)) {
      // The legacy shape has no "withdrawn" status; such editions are not
      // shown by legacy pages. (None exist in the official data.)
      if (edition.publicationStatus === "withdrawn") continue;
      for (const volume of getVolumes(set, edition.id)) {
        books.push(legacyRecord(set, work, edition, volume, getVolumeProducts(set, volume.id)));
      }
    }
  }
  return books;
}

/**
 * One record per multi-volume work, for its set page (/books/{work.slug}/).
 * It carries the work's own title, abstract and set-level products only;
 * nothing is copied up from a single volume except the first volume's
 * cover for cards. Volume pages keep their own records (toLegacyBooks).
 */
export function toLegacySetBooks(set: PublicationSet): Book[] {
  const out: Book[] = [];
  for (const work of set.works) {
    const edition = getPrimaryEdition(set, work.id);
    if (!edition || edition.publicationStatus === "withdrawn") continue;
    const volumes = getVolumes(set, edition.id);
    if (volumes.length < 2 || volumes.some((v) => v.slug === work.slug)) continue;
    const memberProducts = volumes.flatMap((v) => getVolumeProducts(set, v.id));
    const record = legacyRecord(set, work, edition, undefined, getSetProducts(set, edition.id));
    // Formats and licence describe what the set is published in.
    const formats = Array.from(new Set(memberProducts.map((p) => LEGACY_FORMAT[p.format])));
    if (memberProducts.some((p) => p.accessModel === "open-access")) formats.push("Open Access");
    out.push({
      ...record,
      format: record.format.length ? record.format : formats,
      // Set-level products already resolved the licence in legacyRecord
      // (open access first). Members are only a fallback, with the same rule.
      license: getSetProducts(set, edition.id).length
        ? record.license
        : (memberProducts.find((p) => p.accessModel === "open-access" && p.license) ?? memberProducts[0])?.license ?? record.license,
      volumeSlugs: volumes.map((v) => v.slug),
    });
  }
  return out;
}

// ─── Table of contents: legacy string[] → TocNode[] ─────────────────────────

const TOC_PATTERNS: [RegExp, TocNodeType][] = [
  [/^(preface|foreword|editors?['’]? preface|序言?|前言|編者序|编者序)(\b|[（(：:\s]|$)/i, "preface"],
  [/^(introduction|editors?['’]? introduction|導論|导论|編者導言|编者导言|緒論|绪论)/i, "introduction"],
  [/^(part\s+[ivxlc\d]+|第[一二三四五六七八九十百]+(部分|編|编))/i, "part"],
  [/^(chapter\s+\d+|\d+\.\s|第[一二三四五六七八九十百]+章)/i, "chapter"],
  [/^(conclusion|結論|结论)/i, "conclusion"],
  [/^(appendix|附錄|附录)/i, "appendix"],
  [/^(bibliography|references|參考書目|參考文獻|参考文献)$/i, "bibliography"],
  [/^(index|索引)$/i, "index"],
  [/^(afterword|後記|后记|notes on contributors|作者簡介|作者简介)$/i, "back-matter"],
];

/**
 * Converts a legacy flat list into TocNodes without changing a single title
 * or the order. Entries that cannot be classified with confidence become
 * type "other" for the data maintainer to confirm. No page labels are made up.
 */
export function tocFromLegacyStrings(entries: string[], idPrefix: string): TocNode[] {
  return entries.map((title, i) => ({
    id: `${idPrefix}-${String(i + 1).padStart(2, "0")}`,
    type: TOC_PATTERNS.find(([re]) => re.test(title.trim()))?.[1] ?? "other",
    title,
  }));
}
