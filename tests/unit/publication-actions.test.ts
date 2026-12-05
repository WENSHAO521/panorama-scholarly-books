/** P0-03 / P0-05: Publication Action Resolver, download permissions, metadata. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { resolvePublicationActions, type ResolvedActions } from "@/domain/publishing/availability";
import { canPublicDownload, publicDownloadDenial, isAcceptableDownloadUrl } from "@/domain/publishing/permissions";
import { resolveBookSlug, getVolumeProducts } from "@/domain/publishing/selectors";
import type { BookEdition, BookProduct, PublicationSet } from "@/domain/publishing/types";
import { getBookPageModel } from "@/lib/catalogue";
import { bookMetadata, bookJsonLd } from "@/lib/bookMetadata";
import { apaCitation, bibtexCitation, psgCitation } from "@/lib/citation";
import { catalogue, getBookBySlug } from "@/data/books";
import { fixtureSet } from "../fixtures/publications";

const kinds = (r: ResolvedActions) => [r.primary?.kind, ...r.secondary.map((a) => a.kind)].filter(Boolean);

function actionsFor(set: PublicationSet, slug: string, patch?: (p: BookProduct[], e: BookEdition) => void) {
  const s = structuredClone(set);
  const page = resolveBookSlug(s, slug)!;
  const products = getVolumeProducts(s, page.volume!.id);
  patch?.(products, page.edition);
  return resolvePublicationActions({ work: page.work, edition: page.edition, volume: page.volume, products });
}

// ─── Official titles ────────────────────────────────────────────────────────

test("published not-for-sale title: request a copy, sample chapter, cite; no buy or download", () => {
  const a = getBookPageModel("chan-buddhism-sinicization-collected-essays-cn")!.actions;
  assert.equal(a.primary?.kind, "request-copy");
  assert.deepEqual(kinds(a), ["request-copy", "sample-chapter", "cite", "rights"]);
  assert.ok(a.citable);
});

for (const slug of ["china-development-strategy-policy-practice-vol1-cn", "china-development-strategy-policy-practice-vol2-cn", "weight-of-institutions"]) {
  test(`forthcoming ${slug}: publication enquiry only, never a copy request, order, preorder or download`, () => {
    const a = getBookPageModel(slug)!.actions;
    assert.equal(a.primary?.kind, "publication-inquiry");
    for (const k of ["request-copy", "order-inquiry", "preorder", "download", "buy", "sample-chapter"]) assert.ok(!kinds(a).includes(k as never), k);
    assert.equal(a.citable, false);
  });
}

test("every official page resolves to a public page with at most one primary action", () => {
  for (const b of catalogue) {
    const a = getBookPageModel(b.slug)!.actions;
    assert.ok(a.publicPage, b.slug);
    assert.ok(a.primary, b.slug);
    assert.equal(new Set([a.primary, ...a.secondary].map((x) => `${x!.kind}|${x!.href}`)).size, 1 + a.secondary.length);
  }
});

// ─── Rule table with fixtures ───────────────────────────────────────────────

test("published, on sale with a purchase route → buy", () => {
  const a = actionsFor(fixtureSet, "fx-single", (p) => { p[0].externalPurchaseUrl = "https://shop.example/x"; });
  assert.equal(a.primary?.kind, "buy");
  assert.ok(!kinds(a).includes("order-inquiry"));
});

test("published, on sale without a purchase route → order enquiry (no dead buy button)", () => {
  const a = actionsFor(fixtureSet, "fx-single");
  assert.equal(a.primary?.kind, "order-inquiry");
  assert.ok(!kinds(a).includes("buy"));
});

test("published open-access e-book → one download per format, first is primary, no copy request", () => {
  const a = actionsFor(fixtureSet, "fx-oa");
  assert.equal(a.primary?.kind, "download");
  assert.equal(a.primary?.href, "/downloads/fx-oa.pdf");
  assert.equal(kinds(a).filter((k) => k === "download").length, 1);
  assert.ok(!kinds(a).includes("request-copy"));
});

test("a duplicated PDF product does not produce two download buttons", () => {
  const a = actionsFor(fixtureSet, "fx-oa", (p) => { p.push({ ...p[0], id: "dup" }); });
  assert.equal(kinds(a).filter((k) => k === "download").length, 1);
});

test("open access and restricted do not conflict: restricted product never downloads", () => {
  const a = actionsFor(fixtureSet, "fx-oa", (p) => { p[0].accessModel = "restricted"; });
  assert.ok(!kinds(a).includes("download"));
  assert.equal(a.primary?.kind, "request-copy");
});

test("preorder shown only with a live preorder link", () => {
  const without = actionsFor(fixtureSet, "fx-forthcoming", (p) => { p[0].availability = "preorder"; });
  assert.ok(!kinds(without).includes("preorder"));
  const withUrl = actionsFor(fixtureSet, "fx-forthcoming", (p) => { p[0].availability = "preorder"; p[0].externalPurchaseUrl = "https://shop.example/pre"; });
  assert.equal(withUrl.primary?.kind, "preorder");
});

test("forthcoming never downloads, even if a download is attached by mistake", () => {
  const a = actionsFor(fixtureSet, "fx-forthcoming", (p) => {
    p[0].accessModel = "open-access"; p[0].license = "CC BY-NC-ND 4.0"; p[0].download = { url: "/downloads/x.pdf", publicAccess: true };
  });
  assert.ok(!kinds(a).includes("download"));
});

test("out of stock → availability enquiry", () => {
  const a = actionsFor(fixtureSet, "fx-set-vol2");
  assert.equal(a.primary?.kind, "stock-inquiry");
});

test("discontinued → record kept, nothing to obtain", () => {
  const a = actionsFor(fixtureSet, "fx-editions-1st");
  assert.equal(a.primary, undefined);
  assert.deepEqual(kinds(a), ["cite", "rights"]);
});

test("withdrawn edition → citation only", () => {
  const a = actionsFor(fixtureSet, "fx-single", (_p, e) => { e.publicationStatus = "withdrawn"; });
  assert.deepEqual(kinds(a), ["cite"]);
});

test("draft or hidden works get no public page", () => {
  const s = structuredClone(fixtureSet);
  s.works.find((w) => w.id === "fx-single")!.visibility = "draft";
  const page = resolveBookSlug(s, "fx-single")!;
  const r = resolvePublicationActions({ work: page.work, edition: page.edition, volume: page.volume, products: [] });
  assert.equal(r.publicPage, false);
  assert.deepEqual(kinds(r), []);
});

// ─── Download permission (P0-05) ────────────────────────────────────────────

test("a download URL alone never grants a public download", () => {
  const ed = fixtureSet.editions.find((e) => e.id === "fx-single-ed1")!;
  const p = { ...fixtureSet.products.find((x) => x.id === "fx-single-pdf")!, download: { url: "/downloads/a.pdf", publicAccess: true } };
  assert.equal(publicDownloadDenial(p, ed), "not-open-access");
  assert.equal(publicDownloadDenial({ ...p, accessModel: "open-access", license: undefined }, ed), "no-licence");
  assert.equal(publicDownloadDenial({ ...p, accessModel: "open-access", license: "CC BY-NC-ND 4.0", download: { url: "/downloads/a.pdf", publicAccess: false } }, ed), "not-public");
  assert.ok(canPublicDownload({ ...p, accessModel: "open-access", license: "CC BY-NC-ND 4.0" }, ed));
});

test("download URLs must be a /downloads/ file or https", () => {
  assert.ok(isAcceptableDownloadUrl("/downloads/book.pdf"));
  assert.ok(isAcceptableDownloadUrl("https://cdn.example.org/book.epub"));
  assert.ok(!isAcceptableDownloadUrl("/covers/book.pdf"));
  assert.ok(!isAcceptableDownloadUrl("/downloads/../secret.pdf"));
  assert.ok(!isAcceptableDownloadUrl("http://insecure.example/book.pdf"));
  assert.ok(!isAcceptableDownloadUrl("javascript:alert(1)"));
});

// ─── Scholarly metadata ─────────────────────────────────────────────────────

test("published title emits Highwire tags with its real ISBN and no PDF URL", () => {
  const other = bookMetadata(getBookBySlug("chan-buddhism-sinicization-collected-essays-cn")!, "en").other as Record<string, unknown>;
  assert.equal(other.citation_publication_date, "2026");
  // Both ISBNs actually assigned (paperback first, then PDF).
  assert.deepEqual(other.citation_isbn, ["978-988-72442-0-2", "978-988-72442-1-9"]);
  assert.equal(other.citation_language, "zh");
  assert.equal(other.citation_pdf_url, undefined);
});

test("forthcoming titles emit no citation_* tags and no publication date or ISBN in JSON-LD", () => {
  for (const slug of ["weight-of-institutions", "china-development-strategy-policy-practice-vol1-cn"]) {
    for (const loc of ["en", "zh-Hant", "zh-Hans"] as const) {
      const book = getBookBySlug(slug)!;
      assert.deepEqual(bookMetadata(book, loc).other, {}, `${slug} ${loc}`);
      const ld = bookJsonLd(book, loc);
      assert.equal(ld.datePublished, undefined);
      assert.equal(ld.isbn, undefined);
      assert.equal(ld.creativeWorkStatus, "Forthcoming");
    }
  }
});

test("forthcoming titles are cited as forthcoming, not with the tentative year", () => {
  const b = getBookBySlug("weight-of-institutions")!;
  assert.match(apaCitation(b), /\(in press\)/);
  assert.match(psgCitation(b), /\. Forthcoming\. /);
  assert.match(bibtexCitation(b), /year = \{forthcoming\}/);
  assert.doesNotMatch(apaCitation(b) + psgCitation(b) + bibtexCitation(b), /2027/);
  assert.match(apaCitation(getBookBySlug("chan-buddhism-sinicization-collected-essays-cn")!), /\(2026\)/);
});
