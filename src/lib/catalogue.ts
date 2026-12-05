/**
 * Application-facing access to the publication model, bound to the
 * official dataset. Pages use these instead of reaching into the data files.
 */
import { publications } from "@/data/publications";
import { getVolumeProducts, getSetProducts, getVolumes, resolveBookSlug, type ResolvedPage } from "@/domain/publishing/selectors";
import { resolvePublicationActions, type ResolvedActions } from "@/domain/publishing/availability";
import type { BookProduct, BookVolume } from "@/domain/publishing/types";
import { buildSearchDocuments, search, type SearchDocument } from "@/lib/search/engine";
import { buildEntries, type CatalogueEntry, type Vocabulary } from "@/lib/catalogueQuery";
import { subjectLabel } from "@/lib/i18nLabels";
import { series } from "@/data/series";

export interface BookPageModel extends ResolvedPage {
  products: BookProduct[];
  actions: ResolvedActions;
}

export function getBookPageModel(slug: string): BookPageModel | undefined {
  const page = resolveBookSlug(publications, slug);
  if (!page) return undefined;
  const products = page.volume ? getVolumeProducts(publications, page.volume.id) : getSetProducts(publications, page.edition.id);
  const actions = resolvePublicationActions({ work: page.work, edition: page.edition, volume: page.volume, products });
  return { ...page, products, actions };
}

export interface VolumeNav {
  /** Set page of the work; absent if the work has no separate set page. */
  setSlug?: string;
  setTitle: string;
  /** The volume this page is for; undefined on the set page. */
  currentId?: string;
  volumes: BookVolume[];
}

/** Volumes of the page's edition, for the volume switcher. Undefined for single-volume books. */
export function getVolumeNav(slug: string): VolumeNav | undefined {
  const page = resolveBookSlug(publications, slug);
  if (!page) return undefined;
  const volumes = getVolumes(publications, page.edition.id);
  if (volumes.length < 2) return undefined;
  const setSlug = volumes.some((v) => v.slug === page.work.slug) ? undefined : page.work.slug;
  return { setSlug, setTitle: page.work.title, currentId: page.volume?.id, volumes };
}

// ─── Discovery (search, filters) ────────────────────────────────────────────


const LEGACY_LANG: Record<string, string> = { English: "en", "Chinese (Simplified)": "zh-Hans", "Chinese (Traditional)": "zh-Hant" };
const LEGACY_TYPE: Record<string, string> = {
  Monograph: "monograph", "Essay Collection": "essay-collection", "Edited Volume": "edited-volume", Textbook: "textbook",
  "Reference Work": "reference-work",
  "Research Report": "research-report", "Conference Proceedings": "conference-proceedings",
};

export const searchDocuments: SearchDocument[] = buildSearchDocuments(publications, {
  subjectLabels: (id) => {
    const en = publications.subjects.find((s) => s.id === id)?.label.en;
    return en ? [subjectLabel(en, "zh-Hant"), subjectLabel(en, "zh-Hans")] : [];
  },
  seriesTitles: (id) => Object.values(series.find((s) => s.id === id)?.title ?? {}),
});

export const catalogueEntries: CatalogueEntry[] = buildEntries(publications);

export const catalogueVocabulary: Vocabulary = {
  allowed: {
    subject: publications.subjects.map((s) => s.id),
    status: ["published", "forthcoming"],
    year: Array.from(new Set(catalogueEntries.map((e) => e.year).filter(Boolean).map(String))),
    lang: Array.from(new Set(catalogueEntries.map((e) => e.language))),
    type: ["monograph", "essay-collection", "edited-volume", "textbook", "reference-work", "research-report", "conference-proceedings"],
    series: series.map((s) => s.id),
    format: ["hardcover", "paperback", "pdf", "epub", "other"],
    access: ["open"],
    availability: ["not-released", "available", "preorder", "out-of-stock", "not-for-sale", "discontinued", "inquiry-only"],
  },
  legacy: {
    lang: LEGACY_LANG,
    type: LEGACY_TYPE,
    subject: Object.fromEntries(publications.subjects.map((s) => [s.label.en, s.id])),
  },
};

/** Ranked page slugs for a free-text query (header search dialog). */
export function searchCatalogue(query: string): string[] {
  return search(searchDocuments, query).map((h) => h.slug);
}
