/**
 * Read-only queries over a PublicationSet. Every function takes the set as
 * its first argument so tests can run them against fixtures; application
 * code uses the bound versions exported from src/lib/catalogue.ts.
 */
import type {
  BookEdition,
  BookProduct,
  BookVolume,
  BookWork,
  Contributor,
  PublicationSet,
} from "./types";

/** Visible on the site. Whether a set may hold fixtures at all is decided by
    the dataset (the official set is validated to hold production records only). */
export function isPublicWork(work: BookWork): boolean {
  return work.visibility === "public";
}

export function getWork(set: PublicationSet, workId: string): BookWork | undefined {
  return set.works.find((w) => w.id === workId);
}

export function getEditions(set: PublicationSet, workId: string): BookEdition[] {
  return set.editions
    .filter((e) => e.workId === workId)
    .sort((a, b) => (a.editionNumber ?? 1) - (b.editionNumber ?? 1) || a.id.localeCompare(b.id));
}

export function getVolumes(set: PublicationSet, editionId: string): BookVolume[] {
  return set.volumes
    .filter((v) => v.editionId === editionId)
    .sort((a, b) => (a.volumeNumber ?? 0) - (b.volumeNumber ?? 0) || a.id.localeCompare(b.id));
}

export function isMultiVolume(set: PublicationSet, editionId: string): boolean {
  return getVolumes(set, editionId).length > 1;
}

/** Products of one volume (formats of that volume). */
export function getVolumeProducts(set: PublicationSet, volumeId: string): BookProduct[] {
  return set.products.filter((p) => p.scope === "single-volume" && p.volumeId === volumeId);
}

/** Complete-set products of an edition (set ISBNs). */
export function getSetProducts(set: PublicationSet, editionId: string): BookProduct[] {
  return set.products.filter((p) => p.scope === "complete-set" && p.editionId === editionId);
}

export function getContributor(set: PublicationSet, id: string): Contributor | undefined {
  return set.contributors.find((c) => c.id === id);
}

/** Effective year: actual publication year, else the announced year. */
export function editionYear(edition: BookEdition): number | undefined {
  return edition.publicationYear ?? edition.expectedPublicationYear;
}

/**
 * The edition a work's page presents by default: the newest published
 * edition, else the newest forthcoming one. Withdrawn editions only when
 * nothing else exists.
 */
export function getPrimaryEdition(set: PublicationSet, workId: string): BookEdition | undefined {
  const all = getEditions(set, workId);
  const rank = (e: BookEdition) => (e.publicationStatus === "published" ? 0 : e.publicationStatus === "forthcoming" ? 1 : 2);
  return [...all].sort(
    (a, b) => rank(a) - rank(b) || (editionYear(b) ?? 0) - (editionYear(a) ?? 0) || (b.editionNumber ?? 1) - (a.editionNumber ?? 1),
  )[0];
}

export interface ResolvedPage {
  work: BookWork;
  edition: BookEdition;
  /** Set when the slug names a volume page (every single-volume book page). */
  volume?: BookVolume;
}

/** Resolves a /books/{slug}/ page slug to its records. */
export function resolveBookSlug(set: PublicationSet, slug: string): ResolvedPage | undefined {
  const volume = set.volumes.find((v) => v.slug === slug);
  if (volume) {
    const edition = set.editions.find((e) => e.id === volume.editionId);
    const work = edition && getWork(set, edition.workId);
    if (edition && work) return { work, edition, volume };
  }
  const work = set.works.find((w) => w.slug === slug);
  const edition = work && getPrimaryEdition(set, work.id);
  if (work && edition) return { work, edition };
  return undefined;
}

function worksWithStatus(set: PublicationSet, status: BookEdition["publicationStatus"]): BookWork[] {
  return set.works.filter((w) => isPublicWork(w) && getPrimaryEdition(set, w.id)?.publicationStatus === status);
}

/** Public works whose primary edition is published. Derived from status, never from year. */
export function getPublishedWorks(set: PublicationSet): BookWork[] {
  return worksWithStatus(set, "published");
}

/** Public works whose primary edition is formally announced but not yet published. */
export function getForthcomingWorks(set: PublicationSet): BookWork[] {
  return worksWithStatus(set, "forthcoming");
}

/** Public works with at least one open-access product on their primary edition. */
export function getOpenAccessWorks(set: PublicationSet): BookWork[] {
  return set.works.filter((w) => {
    if (!isPublicWork(w)) return false;
    const ed = getPrimaryEdition(set, w.id);
    return !!ed && set.products.some((p) => p.editionId === ed.id && p.accessModel === "open-access");
  });
}

/** Every ISBN assigned anywhere under a work (for search and lookups). */
export function getWorkIsbns(set: PublicationSet, workId: string): string[] {
  const editionIds = new Set(getEditions(set, workId).map((e) => e.id));
  return set.products.filter((p) => editionIds.has(p.editionId) && p.isbn).map((p) => p.isbn!);
}
