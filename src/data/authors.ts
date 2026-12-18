import type { Contributor, ContributorRole, LocalizedText, PublicationSet } from "@/domain/publishing/types";
import { publications } from "@/data/publications";
import { getShelfBook, slugifyName, type Book } from "@/data/books";

/**
 * Author pages, built from the contributor model: one page per person
 * (whatever name a title prints), one entry per work (a multi-volume work
 * is listed once, as its set). Only public production contributors credited
 * on public works get a page, so drafts never expose a name.
 */
export interface AuthorSummary {
  id: string;
  /** Primary URL segment: /authors/{slug}/. */
  slug: string;
  name: string;
  localizedNames?: LocalizedText;
  romanizedName?: string;
  bio?: string;
  bioZh?: string;
  bioZhHans?: string;
  affiliation?: LocalizedText;
  orcid?: string;
  /** Roles held across the listed works, in a fixed order. */
  roles: ContributorRole[];
  /**
   * Older URL segments for the same person (e.g. a page once made from a
   * printed romanized name). They still render, with a canonical link to
   * the primary slug, so no published author URL stops working.
   */
  aliasSlugs: string[];
  books: Book[];
}

const ROLE_ORDER: ContributorRole[] = ["author", "editor", "translator", "compiler", "contributor"];

/** Every printed form of a contributor's name: display, localized, romanized, aliases, credited-as. */
export function contributorNames(set: PublicationSet, c: Contributor): string[] {
  const credited = set.works.flatMap((w) => w.contributors.filter((cr) => cr.contributorId === c.id && cr.creditedAs).map((cr) => cr.creditedAs!));
  return Array.from(
    new Set([c.displayName, ...Object.values(c.localizedNames ?? {}), c.romanizedName, ...(c.aliases ?? []), ...credited].filter((n): n is string => !!n?.trim())),
  );
}

/** Pure builder, so fixtures can be tested without the official data. */
export function buildAuthors(set: PublicationSet, shelfBook: (workId: string) => Book | undefined): AuthorSummary[] {
  const out: AuthorSummary[] = [];
  for (const c of set.contributors) {
    if (c.visibility !== "public" || c.recordType !== "production") continue;
    const credits = set.works
      .filter((w) => w.visibility === "public" && w.recordType === "production")
      .flatMap((w) => w.contributors.filter((cr) => cr.contributorId === c.id).map((cr) => ({ work: w, role: cr.role })));
    const books = Array.from(new Map(credits.map(({ work }) => [work.id, shelfBook(work.id)])).values()).filter((b): b is Book => !!b);
    if (books.length === 0) continue;
    const roles = ROLE_ORDER.filter((r) => credits.some((cr) => cr.role === r && shelfBook(cr.work.id)));
    // Legacy pages were made per printed credit line; every printed form
    // that produced a different slug stays reachable.
    const credited = set.works.flatMap((w) => w.contributors.filter((cr) => cr.contributorId === c.id && cr.creditedAs).map((cr) => cr.creditedAs!));
    const aliasSlugs = Array.from(new Set([...credited, ...(c.aliases ?? [])].map(slugifyName))).filter((s) => s && s !== c.slug);
    out.push({
      id: c.id,
      slug: c.slug,
      name: c.displayName,
      localizedNames: c.localizedNames,
      romanizedName: c.romanizedName,
      // A biography supplied only in Chinese is shown as written on every
      // language page; no English text is invented.
      bio: c.biography?.en ?? c.biography?.["zh-Hant"] ?? c.biography?.["zh-Hans"],
      bioZh: c.biography?.["zh-Hant"],
      bioZhHans: c.biography?.["zh-Hans"],
      affiliation: c.affiliation,
      orcid: c.orcid,
      roles,
      aliasSlugs,
      books: books.sort((a, b) => (b.publicationYear ?? 0) - (a.publicationYear ?? 0)),
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

const authors = buildAuthors(publications, getShelfBook);

export function getAllAuthors(): AuthorSummary[] {
  return authors;
}

/** By primary slug or by an older alias slug. */
export function getAuthorBySlug(slug: string): AuthorSummary | undefined {
  return authors.find((a) => a.slug === slug) ?? authors.find((a) => a.aliasSlugs.includes(slug));
}

/** Every URL segment that must be generated: primary slugs and aliases. */
export function getAuthorPageSlugs(): string[] {
  return authors.flatMap((a) => [a.slug, ...a.aliasSlugs]);
}

const byName = new Map<string, AuthorSummary>();
for (const a of authors) {
  const c = publications.contributors.find((x) => x.id === a.id)!;
  for (const n of contributorNames(publications, c)) if (!byName.has(n)) byName.set(n, a);
}

/** Primary author-page slug for a printed name; falls back to the name's own slug. */
export function authorSlugForName(name: string): string {
  return byName.get(name)?.slug ?? slugifyName(name);
}

const ROLE_LABELS: Record<ContributorRole, { en: string; "zh-Hant": string; "zh-Hans": string }> = {
  author: { en: "Author", "zh-Hant": "作者", "zh-Hans": "作者" },
  editor: { en: "Editor", "zh-Hant": "主編", "zh-Hans": "主编" },
  translator: { en: "Translator", "zh-Hant": "譯者", "zh-Hans": "译者" },
  compiler: { en: "Compiler", "zh-Hant": "編纂", "zh-Hans": "编纂" },
  contributor: { en: "Contributor", "zh-Hant": "撰稿人", "zh-Hans": "撰稿人" },
};

export function roleLabel(role: ContributorRole, locale: "en" | "zh-Hant" | "zh-Hans"): string {
  return ROLE_LABELS[role][locale];
}
