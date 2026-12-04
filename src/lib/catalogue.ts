/**
 * Application-facing access to the publication model, bound to the
 * official dataset. Pages use these instead of reaching into the data files.
 */
import { publications } from "@/data/publications";
import { getVolumeProducts, getSetProducts, resolveBookSlug, type ResolvedPage } from "@/domain/publishing/selectors";
import { resolvePublicationActions, type ResolvedActions } from "@/domain/publishing/availability";
import type { BookProduct } from "@/domain/publishing/types";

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
