/**
 * Catalogue query pipeline:
 *
 *   public entries → filters → keyword match & relevance → chosen sort → results
 *
 * Filters use stable ids, never translated labels, so a query survives a
 * language switch. Within one dimension values are OR'ed; dimensions are
 * AND'ed. URL parameters are validated: unknown values are dropped, never
 * thrown on.
 */
import type { Availability, BookProduct, BookTypeId, ProductFormat, PublicationSet } from "@/domain/publishing/types";
import { getEditions, getVolumes, getVolumeProducts, getSetProducts, getPrimaryEdition, editionYear } from "@/domain/publishing/selectors";
import type { SearchDocument } from "@/lib/search/engine";
import { search } from "@/lib/search/engine";

export type SortKey = "relevance" | "newest" | "oldest" | "title";
export type ViewMode = "grid" | "list";
export type StatusId = "published" | "forthcoming";

export interface CatalogueEntry {
  /** Page the entry links to: a volume page, or a multi-volume work's set page. */
  slug: string;
  /** Pages whose search documents count for this entry (its volumes). */
  memberSlugs: string[];
  workId: string;
  title: string;
  status: StatusId;
  year?: number;
  subjectIds: string[];
  language: string;
  bookType: BookTypeId;
  seriesId?: string;
  formats: ProductFormat[];
  openAccess: boolean;
  availability: Availability[];
}

export interface Filters {
  subject: string[];
  status: StatusId[];
  year: string[];
  lang: string[];
  type: BookTypeId[];
  series: string[];
  format: ProductFormat[];
  access: "open"[];
  availability: Availability[];
}

export type FilterKey = keyof Filters;
export const FILTER_KEYS: FilterKey[] = ["subject", "status", "year", "lang", "type", "series", "format", "access", "availability"];

export interface CatalogueQuery {
  q: string;
  filters: Filters;
  /** Explicit user choice; undefined = default for the query. */
  sort?: SortKey;
  view?: ViewMode;
}

export const emptyFilters = (): Filters => ({
  subject: [], status: [], year: [], lang: [], type: [], series: [], format: [], access: [], availability: [],
});

export function defaultSort(q: string): SortKey {
  return q.trim() ? "relevance" : "newest";
}

export function effectiveSort(query: CatalogueQuery): SortKey {
  const s = query.sort ?? defaultSort(query.q);
  // Relevance means nothing without a query.
  return s === "relevance" && !query.q.trim() ? "newest" : s;
}

// ─── Entries ────────────────────────────────────────────────────────────────

/**
 * One entry per work as readers browse it: a single-volume book is its page;
 * a multi-volume work (primary edition) is one entry for its set page, whose
 * values are the union of its volumes'. Other editions of a work keep one
 * entry per volume page.
 */
export function buildEntries(set: PublicationSet): CatalogueEntry[] {
  const out: CatalogueEntry[] = [];
  for (const work of set.works) {
    if (work.visibility !== "public") continue;
    const primary = getPrimaryEdition(set, work.id);
    for (const edition of getEditions(set, work.id)) {
      if (edition.publicationStatus === "withdrawn") continue;
      const volumes = getVolumes(set, edition.id);
      const base = {
        workId: work.id,
        status: (edition.publicationStatus === "published" ? "published" : "forthcoming") as StatusId,
        year: editionYear(edition),
        subjectIds: work.subjectIds,
        language: edition.language,
        bookType: work.bookType,
        seriesId: work.seriesId,
      };
      const entry = (slug: string, title: string, memberSlugs: string[], products: BookProduct[]): CatalogueEntry => ({
        ...base,
        slug,
        memberSlugs,
        title,
        formats: Array.from(new Set(products.map((p) => p.format))),
        openAccess: products.some((p) => p.accessModel === "open-access"),
        availability: Array.from(new Set(products.map((p) => p.availability))),
      });
      const grouped = volumes.length > 1 && edition.id === primary?.id && !volumes.some((v) => v.slug === work.slug);
      if (grouped) {
        const products = [...getSetProducts(set, edition.id), ...volumes.flatMap((v) => getVolumeProducts(set, v.id))];
        out.push(entry(work.slug, work.title, volumes.map((v) => v.slug), products));
      } else {
        for (const v of volumes) out.push(entry(v.slug, v.title ?? work.title, [v.slug], getVolumeProducts(set, v.id)));
      }
    }
  }
  return out;
}

function entryValues(e: CatalogueEntry, key: FilterKey): string[] {
  switch (key) {
    case "subject": return e.subjectIds;
    case "status": return [e.status];
    case "year": return e.year ? [String(e.year)] : [];
    case "lang": return [e.language];
    case "type": return [e.bookType];
    case "series": return e.seriesId ? [e.seriesId] : [];
    case "format": return e.formats;
    case "access": return e.openAccess ? ["open"] : [];
    case "availability": return e.availability;
  }
}

// ─── Facets ─────────────────────────────────────────────────────────────────

export interface FacetOption { value: string; count: number }

/**
 * Options for each dimension, computed from the entries. A dimension is
 * returned only if choosing one of its options would actually narrow the
 * catalogue (or something in it is already selected).
 */
export function facetOptions(entries: CatalogueEntry[], selected?: Filters): Partial<Record<FilterKey, FacetOption[]>> {
  const out: Partial<Record<FilterKey, FacetOption[]>> = {};
  for (const key of FILTER_KEYS) {
    const counts = new Map<string, number>();
    for (const e of entries) for (const v of entryValues(e, key)) counts.set(v, (counts.get(v) ?? 0) + 1);
    const options = [...counts].map(([value, count]) => ({ value, count }));
    options.sort((a, b) => (key === "year" ? Number(b.value) - Number(a.value) : a.value.localeCompare(b.value)));
    const narrows = options.some((o) => o.count < entries.length) || options.length > 1;
    if ((narrows && options.length > 0) || (selected && selected[key].length > 0)) out[key] = options;
  }
  return out;
}

// ─── Run ────────────────────────────────────────────────────────────────────

export function applyFilters(entries: CatalogueEntry[], filters: Filters): CatalogueEntry[] {
  return entries.filter((e) =>
    FILTER_KEYS.every((key) => {
      const wanted = filters[key] as string[];
      if (wanted.length === 0) return true;
      const have = entryValues(e, key);
      return wanted.some((w) => have.includes(w));
    }),
  );
}

export function runQuery(
  entries: CatalogueEntry[],
  docs: SearchDocument[],
  query: CatalogueQuery,
  locale = "en",
): CatalogueEntry[] {
  const filtered = applyFilters(entries, query.filters);
  const q = query.q.trim();
  const scores = new Map<string, number>();
  let list = filtered;
  if (q) {
    // An entry scores as its best-matching page (e.g. a set entry matches
    // the ISBN of one of its volumes).
    const owner = new Map<string, string>();
    for (const e of filtered) for (const m of [e.slug, ...e.memberSlugs]) owner.set(m, e.slug);
    for (const hit of search(docs.filter((d) => owner.has(d.slug)), q)) {
      const slug = owner.get(hit.slug)!;
      scores.set(slug, Math.max(scores.get(slug) ?? 0, hit.score));
    }
    list = filtered.filter((e) => scores.has(e.slug));
  }
  const byTitle = (a: CatalogueEntry, b: CatalogueEntry) => a.title.localeCompare(b.title, locale) || a.slug.localeCompare(b.slug);
  const sort = effectiveSort(query);
  const cmp: Record<SortKey, (a: CatalogueEntry, b: CatalogueEntry) => number> = {
    relevance: (a, b) => (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0) || byTitle(a, b),
    newest: (a, b) => (b.year ?? 0) - (a.year ?? 0) || byTitle(a, b),
    oldest: (a, b) => (a.year ?? 9999) - (b.year ?? 9999) || byTitle(a, b),
    title: byTitle,
  };
  return [...list].sort(cmp[sort]);
}

// ─── URL state ──────────────────────────────────────────────────────────────

const SORTS: SortKey[] = ["relevance", "newest", "oldest", "title"];
const VIEWS: ViewMode[] = ["grid", "list"];

export interface Vocabulary {
  /** Allowed values per dimension (ids). */
  allowed: Partial<Record<FilterKey, string[]>>;
  /** Legacy URL values (English labels from earlier links) → ids. */
  legacy?: Partial<Record<FilterKey, Record<string, string>>>;
}

/** Parses and validates URL parameters. Never throws. */
export function parseQuery(params: URLSearchParams, vocab: Vocabulary): CatalogueQuery {
  const filters = emptyFilters();
  for (const key of FILTER_KEYS) {
    const raw = params.getAll(key).flatMap((v) => v.split(",")).map((v) => v.trim()).filter(Boolean);
    const allowed = new Set(vocab.allowed[key] ?? []);
    const values = raw.map((v) => vocab.legacy?.[key]?.[v] ?? v).filter((v) => allowed.has(v));
    (filters[key] as string[]) = Array.from(new Set(values));
  }
  const q = (params.get("q") ?? "").slice(0, 200);
  const s = params.get("sort") as SortKey | null;
  const v = params.get("view") as ViewMode | null;
  return {
    q,
    filters,
    sort: s && SORTS.includes(s) ? s : undefined,
    view: v && VIEWS.includes(v) ? v : undefined,
  };
}

/** Serialises a query; defaults are left out so URLs stay short. */
export function serializeQuery(query: CatalogueQuery): string {
  const p = new URLSearchParams();
  if (query.q.trim()) p.set("q", query.q.trim());
  for (const key of FILTER_KEYS) {
    const vals = query.filters[key] as string[];
    if (vals.length) p.set(key, vals.join(","));
  }
  if (query.sort && query.sort !== defaultSort(query.q)) p.set("sort", query.sort);
  if (query.view) p.set("view", query.view);
  return p.toString();
}
