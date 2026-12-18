/** P0-02: publication model, selectors, identifiers, validation, legacy adapter. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publications } from "@/data/publications";
import { books } from "@/data/books";
import { toLegacyBooks, tocFromLegacyStrings } from "@/domain/publishing/migration";
import { validatePublicationSet } from "@/domain/publishing/validation";
import { isValidIsbn13, isValidIsbn10, normalizeIsbn, isValidDoi, normalizeDoi, isValidOrcid } from "@/domain/publishing/identifiers";
import * as sel from "@/domain/publishing/selectors";
import type { PublicationSet } from "@/domain/publishing/types";
import { fixtureSet, fixtureIsbn } from "../fixtures/publications";

const clone = <T,>(x: T): T => structuredClone(x);
const codes = (s: PublicationSet, production = false) => validatePublicationSet(s, { production }).filter((d) => d.level === "error").map((d) => d.code);

// ─── Official data ──────────────────────────────────────────────────────────

test("official dataset has no validation errors", () => {
  const errors = validatePublicationSet(publications, { production: true }).filter((d) => d.level === "error");
  assert.deepEqual(errors, []);
});

test("legacy adapter reproduces the pre-migration records exactly", () => {
  const baseline = JSON.parse(readFileSync("tests/baseline/legacy-books.json", "utf8"));
  const current = JSON.parse(JSON.stringify(books)).map((b: Record<string, unknown>) => {
    delete b.workId; delete b.editionId; delete b.volumeId;
    return b;
  });
  const bySlug = (a: { slug: string }, b: { slug: string }) => a.slug.localeCompare(b.slug);
  assert.deepEqual(current.sort(bySlug), baseline.sort(bySlug));
});

test("migration is repeatable and produces no duplicate records", () => {
  const a = toLegacyBooks(publications);
  const b = toLegacyBooks(publications);
  assert.deepEqual(a, b);
  assert.equal(new Set(a.map((x) => x.slug)).size, a.length);
});

test("both volumes of the Chinese set belong to one work and keep their URLs", () => {
  const v1 = sel.resolveBookSlug(publications, "china-development-strategy-policy-practice-vol1-cn");
  const v2 = sel.resolveBookSlug(publications, "china-development-strategy-policy-practice-vol2-cn");
  assert.ok(v1?.volume && v2?.volume);
  assert.equal(v1.work.id, v2.work.id);
  assert.equal(v1.volume.volumeNumber, 1);
  assert.equal(v2.volume.volumeNumber, 2);
  assert.notEqual(v1.volume.coverImage, v2.volume.coverImage);
});

test("official ISBNs are attached to the right products", () => {
  const isbns = sel.getWorkIsbns(publications, "chan-buddhism-sinicization-essays");
  assert.deepEqual(isbns.sort(), ["978-988-72442-0-2", "978-988-72442-1-9"]);
  assert.deepEqual(sel.getWorkIsbns(publications, "weight-of-institutions"), []);
});

test("status selectors follow publication status, not year", () => {
  assert.deepEqual(sel.getPublishedWorks(publications).map((w) => w.id), ["chan-buddhism-sinicization-essays"]);
  assert.deepEqual(
    sel.getForthcomingWorks(publications).map((w) => w.id).sort(),
    ["century-of-reform-modern-china", "china-development-strategy-policy-practice", "study-of-chinese-bureaucratic-politics", "weight-of-institutions"],
  );
});

// ─── Model coverage with fixtures ───────────────────────────────────────────

test("fixture set is valid", () => {
  assert.deepEqual(codes(fixtureSet), []);
});

test("supports a multi-volume edition with a complete-set ISBN", () => {
  assert.equal(sel.getVolumes(fixtureSet, "fx-set-ed1").length, 3);
  assert.ok(sel.isMultiVolume(fixtureSet, "fx-set-ed1"));
  assert.equal(sel.getSetProducts(fixtureSet, "fx-set-ed1")[0].isbn, fixtureIsbn("979800000010"));
  assert.equal(sel.getVolumeProducts(fixtureSet, "fx-set-v2")[0].isbn, fixtureIsbn("979800000012"));
  assert.ok(!sel.isMultiVolume(fixtureSet, "fx-single-ed1"));
});

test("supports several formats of one volume, each with its own ISBN", () => {
  const p = sel.getVolumeProducts(fixtureSet, "fx-single-v");
  assert.deepEqual(p.map((x) => x.format), ["hardcover", "paperback", "pdf"]);
  assert.equal(new Set(p.map((x) => x.isbn)).size, 3);
});

test("supports several editions; the newest published is primary", () => {
  assert.equal(sel.getEditions(fixtureSet, "fx-editions").length, 2);
  assert.equal(sel.getPrimaryEdition(fixtureSet, "fx-editions")?.id, "fx-editions-ed2");
  assert.equal(sel.resolveBookSlug(fixtureSet, "fx-editions-1st")?.edition.id, "fx-editions-ed1");
});

test("homonymous contributors stay separate", () => {
  const a = sel.getContributor(fixtureSet, "fx-wang-wei-a");
  const b = sel.getContributor(fixtureSet, "fx-wang-wei-b");
  assert.equal(a?.displayName, b?.displayName);
  assert.notEqual(a?.slug, b?.slug);
});

test("open-access selector uses access model", () => {
  assert.deepEqual(sel.getOpenAccessWorks(fixtureSet).map((w) => w.id), ["fx-oa"]);
});

test("legacy adapter emits one page per volume and maps formats and credits", () => {
  const legacy = toLegacyBooks(fixtureSet);
  assert.deepEqual(legacy.filter((b) => b.workId === "fx-set").map((b) => b.slug), ["fx-set-vol1", "fx-set-vol2", "fx-set-vol3"]);
  const single = legacy.find((b) => b.slug === "fx-single")!;
  assert.deepEqual(single.format, ["Hardcover", "Paperback", "PDF eBook"]);
  assert.equal(single.isbn, fixtureIsbn("979800000001"));
  assert.deepEqual(single.tableOfContentsZhHans, ["序言", "第一编", "第一章"]);
  assert.equal(legacy.find((b) => b.slug === "fx-forthcoming")!.authors[0], "Wei Wang");
  assert.equal(legacy.find((b) => b.slug === "fx-oa")!.pdfUrl, "/downloads/fx-oa.pdf");
});

// ─── Validation diagnostics (never auto-fixed) ──────────────────────────────

test("reports a bad ISBN check digit without changing it", () => {
  const s = clone(fixtureSet);
  s.products[0].isbn = "978-0-0000-0001-0";
  assert.ok(codes(s).includes("invalid-isbn"));
  assert.equal(s.products[0].isbn, "978-0-0000-0001-0");
});

test("reports duplicate ids, duplicate ISBNs and broken foreign keys", () => {
  const s = clone(fixtureSet);
  s.products[1].isbn = s.products[0].isbn;
  s.products.push({ ...s.products[2] });
  s.volumes[1].editionId = "missing";
  s.works[0].contributors.push({ contributorId: "nobody", role: "author", order: 9 });
  s.works[0].subjectIds.push("nope");
  const c = codes(s);
  for (const code of ["duplicate-isbn", "duplicate-id", "unknown-edition", "unknown-contributor", "unknown-subject"]) assert.ok(c.includes(code), code);
});

test("reports status, access and licence conflicts", () => {
  const s = clone(fixtureSet);
  s.editions.find((e) => e.id === "fx-forthcoming-ed1")!.publicationYear = 2027;
  s.products.find((p) => p.id === "fx-forthcoming-pb")!.availability = "available";
  s.products.find((p) => p.id === "fx-single-pdf")!.download = { url: "/x.pdf", publicAccess: true };
  const c = codes(s);
  for (const code of ["forthcoming-with-year", "forthcoming-available", "public-download-not-open"]) assert.ok(c.includes(code), code);
});

test("production mode rejects fixtures and non-public records", () => {
  assert.ok(codes(fixtureSet, true).includes("fixture-in-production"));
  const s = clone(publications);
  s.works[0].visibility = "draft";
  assert.ok(codes(s, true).includes("non-public-in-bundle"));
});

test("slug clashes between works and volumes are reported", () => {
  const s = clone(fixtureSet);
  s.volumes.find((v) => v.id === "fx-set-v1")!.slug = "fx-single";
  assert.ok(codes(s).includes("duplicate-slug"));
});

// ─── Identifiers ────────────────────────────────────────────────────────────

test("ISBN, DOI and ORCID checks", () => {
  assert.ok(isValidIsbn13("978-988-72442-0-2"));
  assert.ok(isValidIsbn13("9789887244202"));
  assert.ok(!isValidIsbn13("978-988-72442-0-3"));
  assert.ok(isValidIsbn10("0-306-40615-2"));
  assert.equal(normalizeIsbn("978 988-72442‐0-2"), "9789887244202");
  assert.ok(isValidDoi("https://doi.org/10.1000/XYZ123"));
  assert.equal(normalizeDoi("doi:10.1000/ABC"), "10.1000/abc");
  assert.ok(!isValidDoi("10.1/x"));
  assert.ok(isValidOrcid("0000-0002-1825-0097"));
  assert.ok(!isValidOrcid("0000-0002-1825-0098"));
});

test("legacy TOC conversion keeps every title and order, and invents no page labels", () => {
  const src = ["Preface", "Part I  Theory", "Chapter 1  Origins", "第二章　發展", "A Mysterious Entry", "Bibliography", "Index"];
  const nodes = tocFromLegacyStrings(src, "x");
  assert.deepEqual(nodes.map((n) => n.title), src);
  assert.deepEqual(nodes.map((n) => n.type), ["preface", "part", "chapter", "chapter", "other", "bibliography", "index"]);
  assert.ok(nodes.every((n) => n.pageLabel === undefined));
  assert.deepEqual(tocFromLegacyStrings(src, "x"), nodes);
});
