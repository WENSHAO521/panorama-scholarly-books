/**
 * Resource authorisation. The site is static: hiding a button is not access
 * control, so a file may only be linked (and only be shipped in public/) if
 * it is authorised for unrestricted public download.
 */
import type { BookEdition, BookProduct } from "./types";

export type DownloadDenial =
  | "no-download"
  | "not-public"
  | "not-open-access"
  | "not-published"
  | "withdrawn-or-discontinued"
  | "no-licence"
  | "bad-url";

/** Same-site path under /downloads/ or an https URL. Nothing else. */
export function isAcceptableDownloadUrl(url: string): boolean {
  if (/^\/downloads\/[A-Za-z0-9._\-/]+\.(pdf|epub)$/.test(url) && !url.includes("..")) return true;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Why a product may not be offered as a public download (undefined = allowed). */
export function publicDownloadDenial(product: BookProduct, edition: BookEdition): DownloadDenial | undefined {
  if (!product.download) return "no-download";
  if (!product.download.publicAccess) return "not-public";
  if (product.accessModel !== "open-access") return "not-open-access";
  if (edition.publicationStatus !== "published") return "not-published";
  if (product.availability === "discontinued" || product.availability === "not-released") return "withdrawn-or-discontinued";
  if (!product.license) return "no-licence";
  if (!isAcceptableDownloadUrl(product.download.url)) return "bad-url";
  return undefined;
}

export function canPublicDownload(product: BookProduct, edition: BookEdition): boolean {
  return publicDownloadDenial(product, edition) === undefined;
}

/** May this edition be presented as a citable, published scholarly work?
    Forthcoming editions never are; a withdrawn edition was published and
    keeps its bibliographic record. */
export function isCitable(edition: BookEdition): boolean {
  return edition.citationEligible && edition.publicationStatus !== "forthcoming";
}
