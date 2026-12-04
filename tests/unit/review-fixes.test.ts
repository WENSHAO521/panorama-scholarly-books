/** Regression tests for the Codex review findings on #19, #20 and #23. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePublicationSet } from "@/domain/publishing/validation";
import { toLegacyBooks } from "@/domain/publishing/migration";
import { resolvePublicationActions } from "@/domain/publishing/availability";
import { resolveBookSlug, getVolumeProducts } from "@/domain/publishing/selectors";
import { citationPdfHref } from "@/lib/bookMetadata";
import { apaCitation, bibtexCitation, psgCitation } from "@/lib/citation";
import type { PublicationSet } from "@/domain/publishing/types";
import { fixtureSet } from "../fixtures/publications";

const clone = (): PublicationSet => structuredClone(fixtureSet);
const slugErrors = (s: PublicationSet) => validatePublicationSet(s).filter((d) => d.code === "duplicate-slug");

test("two volumes of one work may not share a slug", () => {
  assert.deepEqual(slugErrors(clone()), []);
  const s = clone();
  s.volumes.find((v) => v.id === "fx-set-v2")!.slug = "fx-set-vol1";
  assert.equal(slugErrors(s).length, 1);
});

test("volumes of different editions of one work may not share a slug", () => {
  const s = clone();
  s.volumes.find((v) => v.id === "fx-editions-ed1-v")!.slug = "fx-editions";
  assert.equal(slugErrors(s).length, 1);
});

test("a volume of a multi-volume edition may not take the work slug", () => {
  const s = clone();
  s.volumes.find((v) => v.id === "fx-set-v1")!.slug = "fx-set";
  assert.equal(slugErrors(s).length, 1);
});

test("open-access licence is kept when a print edition is all rights reserved", () => {
  const s = clone();
  s.products.push({ id: "fx-oa-pb", editionId: "fx-oa-ed1", volumeId: "fx-oa-v", scope: "single-volume", format: "paperback",
    availability: "available", accessModel: "commercial", license: "All Rights Reserved" });
  const book = toLegacyBooks(s).find((b) => b.slug === "fx-oa")!;
  assert.equal(book.license, "CC BY-NC-ND 4.0");
  assert.ok(book.format.includes("Open Access"));
  assert.equal(book.pdfUrl, "/downloads/fx-oa.pdf");
});

test("DOIs entered with a resolver prefix become bare DOIs, case kept", () => {
  for (const doi of ["https://doi.org/10.1000/XYZ123", "doi:10.1000/XYZ123", "10.1000/XYZ123"]) {
    const s = clone();
    s.editions.find((e) => e.id === "fx-oa-ed1")!.doi = doi;
    const book = toLegacyBooks(s).find((b) => b.slug === "fx-oa")!;
    assert.equal(book.doi, "10.1000/XYZ123");
    assert.ok(apaCitation(book).endsWith(" https://doi.org/10.1000/XYZ123"));
  }
});

test("an undated forthcoming title has no year, never 0", () => {
  const s = clone();
  delete s.editions.find((e) => e.id === "fx-forthcoming-ed1")!.expectedPublicationYear;
  assert.deepEqual(validatePublicationSet(s).filter((d) => d.level === "error"), []);
  const book = toLegacyBooks(s).find((b) => b.slug === "fx-forthcoming")!;
  assert.equal(book.publicationYear, undefined);
  for (const c of [apaCitation(book), psgCitation(book), bibtexCitation(book)]) assert.ok(!/\b0\b/.test(c), c);
});

function actions(s: PublicationSet, slug: string) {
  const page = resolveBookSlug(s, slug)!;
  return resolvePublicationActions({ work: page.work, edition: page.edition, volume: page.volume, products: getVolumeProducts(s, page.volume!.id) });
}

test("citation_pdf_url is only ever a PDF", () => {
  assert.equal(citationPdfHref(actions(clone(), "fx-oa")), "/downloads/fx-oa.pdf");
  const s = clone();
  const p = s.products.find((x) => x.id === "fx-oa-pdf")!;
  p.format = "epub";
  p.download = { url: "/downloads/fx-oa.epub", publicAccess: true };
  const a = actions(s, "fx-oa");
  assert.equal(a.primary?.kind, "download");
  assert.equal(citationPdfHref(a), undefined);
});

test("a discontinued restricted title offers no copy request", () => {
  const s = clone();
  s.products.find((x) => x.id === "fx-editions-ed1-pb")!.accessModel = "restricted";
  const a = actions(s, "fx-editions-1st");
  const kinds = [a.primary?.kind, ...a.secondary.map((x) => x.kind)];
  assert.ok(!kinds.includes("request-copy"), kinds.join());
  assert.equal(a.primary, undefined);
});
