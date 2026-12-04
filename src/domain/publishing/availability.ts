/**
 * Publication Action Resolver.
 *
 * The single place that decides which actions a book page offers. Pages
 * render the result; they make no access or sales decisions of their own.
 *
 * Priority (lower = more important):
 *   1  a working read / download / buy / preorder action
 *   2  publisher distribution: copy request, order or stock enquiry,
 *      publication enquiry for a forthcoming title
 *   3  sample chapter request
 *   4  citation
 *   5  rights and permissions
 *
 * An action is only produced when it does something real: no preorder
 * without a live preorder link, no buy without a purchase route, no
 * download without an authorised public file.
 */
import type { BookEdition, BookProduct, BookVolume, BookWork, ProductFormat, Visibility } from "./types";
import { canPublicDownload, isCitable } from "./permissions";

export type ActionKind =
  | "download"
  | "buy"
  | "preorder"
  | "request-copy"
  | "order-inquiry"
  | "stock-inquiry"
  | "publication-inquiry"
  | "sample-chapter"
  | "cite"
  | "rights";

export interface PublicationAction {
  kind: ActionKind;
  priority: 1 | 2 | 3 | 4 | 5;
  /** Absolute URL, mailto: link or in-page anchor. */
  href: string;
  /** For download/buy actions on a specific format. */
  format?: ProductFormat;
  external?: boolean;
}

export interface ResolvedActions {
  /** The main call to action, if any. */
  primary?: PublicationAction;
  /** Everything else, in priority order. */
  secondary: PublicationAction[];
  /** Whether the page should be generated at all. */
  publicPage: boolean;
  citable: boolean;
}

export interface ActionInput {
  work: Pick<BookWork, "title" | "visibility">;
  edition: BookEdition;
  volume?: Pick<BookVolume, "title" | "sampleChapterOnRequest">;
  /** Products of the page's volume (and set products, if relevant). */
  products: BookProduct[];
  /** Publisher contact address for enquiries. */
  contactEmail?: string;
}

export const BOOKS_EMAIL = "books@panorama-sg.com";

/** Mail subjects stay in English: they are read by the books office. */
const SUBJECTS: Partial<Record<ActionKind, string>> = {
  "request-copy": "Request a Copy",
  "order-inquiry": "Order Inquiry",
  "stock-inquiry": "Availability Inquiry",
  "publication-inquiry": "Publication Inquiry",
  "sample-chapter": "Sample Chapter Request",
};

const FORMAT_ORDER: ProductFormat[] = ["pdf", "epub", "hardcover", "paperback", "other"];

export function resolvePublicationActions(input: ActionInput): ResolvedActions {
  const { work, edition, volume, products } = input;
  const email = input.contactEmail ?? BOOKS_EMAIL;
  const title = volume?.title ?? work.title;
  const mail = (kind: ActionKind) => `mailto:${email}?subject=${encodeURIComponent(`${SUBJECTS[kind]}: ${title}`)}`;
  const visible: Visibility[] = ["public"];
  const citable = isCitable(edition);

  if (!visible.includes(work.visibility)) return { secondary: [], publicPage: false, citable: false };

  const actions: PublicationAction[] = [];
  const add = (a: PublicationAction) => {
    if (!actions.some((x) => x.kind === a.kind && x.href === a.href)) actions.push(a);
  };
  const sorted = [...products].sort((a, b) => FORMAT_ORDER.indexOf(a.format) - FORMAT_ORDER.indexOf(b.format));

  if (edition.publicationStatus === "withdrawn") {
    // The bibliographic record stays; nothing can be obtained.
    if (citable) add({ kind: "cite", priority: 4, href: "#cite" });
    return finish(actions, citable);
  }

  if (edition.publicationStatus === "forthcoming") {
    const pre = sorted.find((p) => p.availability === "preorder" && p.externalPurchaseUrl);
    if (pre) add({ kind: "preorder", priority: 1, href: pre.externalPurchaseUrl!, format: pre.format, external: true });
    else add({ kind: "publication-inquiry", priority: 2, href: mail("publication-inquiry") });
    // A forthcoming title can still be cited as forthcoming.
    add({ kind: "cite", priority: 4, href: "#cite" });
    add({ kind: "rights", priority: 5, href: "#rights" });
    return finish(actions, citable);
  }

  // Published.
  for (const p of sorted) {
    if (canPublicDownload(p, edition)) add({ kind: "download", priority: 1, href: p.download!.url, format: p.format });
  }
  for (const p of sorted) {
    if (p.availability === "available" && p.externalPurchaseUrl)
      add({ kind: "buy", priority: 1, href: p.externalPurchaseUrl, format: p.format, external: true });
    if (p.availability === "preorder" && p.externalPurchaseUrl)
      add({ kind: "preorder", priority: 1, href: p.externalPurchaseUrl, format: p.format, external: true });
  }
  const has = (k: ActionKind) => actions.some((a) => a.kind === k);
  const avail = (v: BookProduct["availability"]) => products.some((p) => p.availability === v);
  // A discontinued product can no longer be supplied, even on request.
  const restricted = products.some(
    (p) => p.availability !== "discontinued" && (p.accessModel === "restricted" || p.availability === "not-for-sale"),
  );
  const openAccess = has("download");

  if (restricted && !openAccess) add({ kind: "request-copy", priority: 2, href: mail("request-copy") });
  if (!restricted && !has("buy") && (avail("available") || avail("inquiry-only")) && !openAccess)
    add({ kind: "order-inquiry", priority: 2, href: mail("order-inquiry") });
  if (!has("buy") && !openAccess && avail("out-of-stock") && !avail("available"))
    add({ kind: "stock-inquiry", priority: 2, href: mail("stock-inquiry") });
  if (volume?.sampleChapterOnRequest && !openAccess) add({ kind: "sample-chapter", priority: 3, href: mail("sample-chapter") });
  add({ kind: "cite", priority: 4, href: "#cite" });
  add({ kind: "rights", priority: 5, href: "#rights" });
  return finish(actions, citable);
}

function finish(actions: PublicationAction[], citable: boolean): ResolvedActions {
  const ordered = [...actions].sort((a, b) => a.priority - b.priority);
  const primary = ordered.find((a) => a.priority <= 2);
  return { primary, secondary: ordered.filter((a) => a !== primary), publicPage: true, citable };
}
