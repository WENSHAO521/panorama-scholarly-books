/**
 * Application-facing access to the publication model, bound to the
 * official dataset. Pages use these instead of reaching into the data files.
 */
import { publications } from "@/data/publications";
import { getVolumeProducts, getSetProducts, resolveBookSlug, type ResolvedPage } from "@/domain/publishing/selectors";
import { resolvePublicationActions, type ResolvedActions } from "@/domain/publishing/availability";
import type { BookProduct } from "@/domain/publishing/types";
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

// ─── Discovery (search, filters) ────────────────────────────────────────────


const LEGACY_LANG: Record<string, string> = { English: "en", "Chinese (Simplified)": "zh-Hans", "Chinese (Traditional)": "zh-Hant" };
const LEGACY_TYPE: Record<string, string> = {
  Monograph: "monograph", "Edited Volume": "edited-volume", Textbook: "textbook",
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
    type: ["monograph", "edited-volume", "textbook", "research-report", "conference-proceedings"],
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
