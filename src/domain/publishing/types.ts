/**
 * PSG Books 2.0 publication model.
 *
 *   BookWork            the intellectual work (title, contributors, subjects)
 *   └─ BookEdition      a published or announced edition of the work
 *      ├─ BookVolume    a physical/bibliographic volume of that edition
 *      │  └─ BookProduct  a format of that volume (paperback, PDF…), with its ISBN
 *      └─ BookProduct   a complete-set product (set ISBN), if one exists
 *
 * A single-volume book has exactly one volume, and the interface never
 * labels it "Volume 1". Publication status, availability (can it be
 * obtained), access model (on what terms) and licence are separate fields.
 *
 * Every identifier is a hand-written stable string. Nothing here is derived
 * from array position, time or randomness.
 */
import type { Locale } from "@/lib/locale";

export type { Locale };

export type LocalizedText = Partial<Record<Locale, string>>;

export type RecordType = "production" | "fixture";
export type Visibility = "public" | "draft" | "hidden";

export type PublicationStatus = "forthcoming" | "published" | "withdrawn";

export type ProductFormat = "hardcover" | "paperback" | "pdf" | "epub" | "other";

export type Availability =
  | "not-released"
  | "available"
  | "preorder"
  | "out-of-stock"
  | "not-for-sale"
  | "discontinued"
  | "inquiry-only";

export type AccessModel = "open-access" | "restricted" | "commercial" | "inquiry-only";

export type ContributorRole = "author" | "editor" | "translator" | "compiler" | "contributor";

/** Book types are stable ids; display labels live in the UI layer. */
export type BookTypeId =
  | "monograph"
  | "essay-collection"
  | "edited-volume"
  | "textbook"
  | "reference-work"
  | "research-report"
  | "conference-proceedings";

/**
 * Is a text a formal, complete scholarly abstract, or a descriptive blurb?
 * Only "scholarly" is offered to indexes as an abstract (dcterms.abstract,
 * Schema.org abstract). Unset means "descriptive": a text is never promoted
 * to an abstract unless the publisher has confirmed it is one.
 */
export type AbstractKind = "scholarly" | "descriptive";

/**
 * How an edition may be indexed and distributed. Each switch is separate:
 * none of them depends on Google Books, a DOI or a public PDF. Open access
 * and commercial sale are not set here; they follow from the products.
 */
export interface IndexingPolicy {
  /** Emit scholarly metadata (Highwire, Dublin Core) on this site's pages.
      Default true: every public, citable edition inherits it. */
  siteScholarly?: boolean;
  /** The publisher distributes this edition through Google Books. Default false. */
  googleBooks?: boolean;
  /** Public Google Books page, once it exists (https only). */
  googleBooksUrl?: string;
}

export type License = "All Rights Reserved" | "CC BY-NC-ND 4.0" | "Restricted — Not for Sale";

export interface ContributorCredit {
  contributorId: string;
  role: ContributorRole;
  /** 1-based position in the printed credit line. */
  order: number;
  /** The name exactly as printed on this publication, when it differs from
      the contributor's displayName (e.g. a romanized name on an English title). */
  creditedAs?: string;
  /** What this person did on this title, when the generic role label is
      not the printed wording (e.g. 整理、導讀). Per language. */
  roleNote?: LocalizedText;
}

export interface Contributor {
  id: string;
  /** Public URL slug of the author page. */
  slug: string;
  displayName: string;
  localizedNames?: LocalizedText;
  /** Confirmed Latin-script form, e.g. "Chengwen Song". */
  romanizedName?: string;
  /** Only names confirmed by the publisher's own records. */
  aliases?: string[];
  biography?: LocalizedText;
  affiliation?: LocalizedText;
  orcid?: string;
  website?: string;
  portrait?: string;
  visibility: Visibility;
  recordType: RecordType;
}

export interface Subject {
  id: string;
  label: LocalizedText & { en: string };
}

export type TocNodeType =
  | "front-matter"
  | "preface"
  | "introduction"
  | "volume"
  | "part"
  | "part-introduction"
  | "chapter"
  | "section"
  | "subsection"
  | "conclusion"
  | "appendix"
  | "bibliography"
  | "index"
  | "back-matter"
  | "other";

export interface TocNode {
  id: string;
  type: TocNodeType;
  /** Title in the language of the book. */
  title: string;
  titleTranslations?: LocalizedText;
  /** Printed page label ("ix", "153"). Never invented. */
  pageLabel?: string;
  volumeId?: string;
  children?: TocNode[];
}

export interface BookWork {
  id: string;
  /** URL slug of the work. For a single-volume work it is also the page slug. */
  slug: string;
  title: string;
  subtitle?: string;
  /** Official translations of the title (shown as auxiliary information). */
  titleTranslations?: LocalizedText;
  abstract: LocalizedText;
  /** See AbstractKind. Unset = descriptive. */
  abstractKind?: AbstractKind;
  /** The copyright statement printed in the book, when it differs from the
      generic notice (e.g. a public-domain text with new editorial content).
      Paragraphs are separated by a blank line. */
  rightsStatement?: LocalizedText;
  /** Jacket copy: what the book offers (研究價值) and who it is for (讀者對象). */
  researchValue?: { term: LocalizedText; text: LocalizedText }[];
  readership?: LocalizedText;
  /** Keywords as the publisher gives them, per language. */
  keywords?: Partial<Record<"en" | "zh-Hant" | "zh-Hans", string[]>>;
  contributors: ContributorCredit[];
  subjectIds: string[];
  seriesId?: string;
  bookType: BookTypeId;
  /** BCP 47 tag of the original language, e.g. "zh-Hans", "en". */
  originalLanguage: string;
  visibility: Visibility;
  recordType: RecordType;
}

export interface BookEdition {
  id: string;
  workId: string;
  editionNumber?: number;
  editionLabel?: LocalizedText;
  /** Year of actual publication. Set only once published. */
  publicationYear?: number;
  publicationDate?: string;
  /** Announced, tentative year for a forthcoming edition. */
  expectedPublicationYear?: number;
  expectedPublicationDate?: string;
  publicationStatus: PublicationStatus;
  publisher: string;
  placeOfPublication?: string;
  /** BCP 47 tag of the edition's language. */
  language: string;
  doi?: string;
  /** May this edition be presented to scholarly indexes as citable? */
  citationEligible: boolean;
  /** Indexing and distribution switches; defaults in IndexingPolicy. */
  indexing?: IndexingPolicy;
}

export interface BookVolume {
  id: string;
  editionId: string;
  /** URL slug of the volume page. Single-volume works reuse the work slug. */
  slug: string;
  /** Absent for single-volume works. */
  volumeNumber?: number;
  volumeLabel?: LocalizedText;
  /** Full official title of this volume, when it differs from the work title. */
  title?: string;
  titleTranslations?: LocalizedText;
  pages?: number;
  coverImage?: string;
  /** Intrinsic pixel size of coverImage. */
  coverSize?: [number, number];
  /** Neutral tone for the typographic fallback cover. */
  coverTone?: "white" | "light" | "medium";
  abstract?: LocalizedText;
  /** Kind of this volume's own abstract. Unset = descriptive. */
  abstractKind?: AbstractKind;
  tableOfContents?: TocNode[];
  /** Extra publication details as printed in the book (trim size, word
      count, source text, classification…). Shown in the details list. */
  specs?: { label: LocalizedText; value: LocalizedText }[];
  /** A sample chapter can be requested from the publisher. */
  sampleChapterOnRequest?: boolean;
}

export interface BookProduct {
  id: string;
  editionId: string;
  /** Required when scope is "single-volume". */
  volumeId?: string;
  scope: "single-volume" | "complete-set";
  format: ProductFormat;
  /** Only an ISBN actually assigned to this product. */
  isbn?: string;
  doi?: string;
  availability: Availability;
  accessModel: AccessModel;
  license?: License;
  price?: { amount: number; currency: string };
  download?: { url: string; publicAccess: boolean };
  externalPurchaseUrl?: string;
}

/** Editorial choice for the homepage feature (src/data/featured.ts). */
export interface FeaturedPublication {
  workId: string;
  editionId?: string;
  volumeId?: string;
  enabled: boolean;
  /** Lower comes first. */
  priority?: number;
}

/** A complete, self-contained set of publication records. */
export interface PublicationSet {
  works: BookWork[];
  editions: BookEdition[];
  volumes: BookVolume[];
  products: BookProduct[];
  contributors: Contributor[];
  subjects: Subject[];
  /** Known series ids (from src/data/series.ts). */
  seriesIds: string[];
}
