/** P1-10: one page per person, one entry per work, old author URLs kept. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { authorSlugForName, buildAuthors, getAllAuthors, getAuthorBySlug, getAuthorPageSlugs } from "@/data/authors";
import { getShelfBook } from "@/data/books";
import { authorBreadcrumb, bookBreadcrumb, personJsonLd, seriesBreadcrumb } from "@/lib/structuredData";
import { getBookBySlug } from "@/data/books";
import { series } from "@/data/series";
import { publications } from "@/data/publications";
import type { PublicationSet } from "@/domain/publishing/types";
import { fixtureSet } from "../fixtures/publications";

const SONG = "u5b8b-u6210-u6587";

test("宋成文 and Chengwen Song are one person with both works", () => {
  const a = getAuthorBySlug(SONG)!;
  assert.equal(a.id, "song-chengwen");
  assert.deepEqual(a.books.map((b) => b.slug).sort(), ["century-of-reform-modern-china-1912-2022", "china-development-strategy-policy-practice-cn", "study-of-chinese-bureaucratic-politics", "weight-of-institutions"]);
  assert.deepEqual(a.roles, ["author", "editor"]);
  assert.equal(getAllAuthors().filter((x) => x.romanizedName === "Chengwen Song").length, 1);
});

test("old author URLs still resolve: the alias page is the same person", () => {
  assert.equal(getAuthorBySlug("chengwen-song")?.slug, SONG);
  const old = readFileSync("tests/baseline/routes.txt", "utf8").split("\n").filter((r) => /^(\/zh-han[st])?\/authors\/[^/]+\/$/.test(r));
  const slugs = new Set(getAuthorPageSlugs());
  for (const r of old) assert.ok(slugs.has(r.split("/").at(-2)!), r);
});

test("book pages link every printed name to the primary author page", () => {
  assert.equal(authorSlugForName("Chengwen Song"), SONG);
  assert.equal(authorSlugForName("宋成文"), SONG);
  assert.equal(authorSlugForName("釋延晗"), "u91ca-u5ef6-u6657");
});

test("a multi-volume work is listed once, as its set", () => {
  for (const a of getAllAuthors()) {
    const works = a.books.map((b) => b.workId);
    assert.equal(new Set(works).size, works.length, a.name);
    assert.ok(!a.books.some((b) => b.slug.includes("-vol")), `${a.name} lists a volume`);
  }
});

test("no fixture, draft or hidden contributor gets a page", () => {
  const set: PublicationSet = structuredClone(fixtureSet);
  // Even with every work resolvable, fixture records never produce a page.
  assert.deepEqual(buildAuthors(set, (id) => ({ slug: id, workId: id }) as never), []);
  const ids = new Set(getAllAuthors().map((a) => a.id));
  for (const c of publications.contributors) if (c.visibility !== "public") assert.ok(!ids.has(c.id));
});

test("Person JSON-LD carries only recorded facts", () => {
  const a = getAuthorBySlug(SONG)!;
  const ld = personJsonLd(a, "en");
  assert.equal(ld["@type"], "Person");
  assert.equal(ld.alternateName, "Chengwen Song");
  assert.ok(!("sameAs" in ld) || a.orcid);
  assert.ok(!("affiliation" in ld) || a.affiliation);
  assert.match(String(ld.url), new RegExp(`/authors/${SONG}/$`));
});

test("breadcrumbs: volume pages include their set; series and authors pages have three levels", () => {
  const v1 = getBookBySlug("china-development-strategy-policy-practice-vol1-cn")!;
  const items = (bookBreadcrumb(v1, "zh-Hans") as { itemListElement: { name: string; item: string; position: number }[] }).itemListElement;
  assert.equal(items.length, 4);
  assert.match(items[2].item, /\/zh-hans\/books\/china-development-strategy-policy-practice-cn\/$/);
  assert.deepEqual(items.map((i) => i.position), [1, 2, 3, 4]);
  const single = (bookBreadcrumb(getShelfBook("weight-of-institutions")!, "en") as { itemListElement: unknown[] }).itemListElement;
  assert.equal(single.length, 3);
  assert.equal((seriesBreadcrumb(series[0], "zh-Hant") as { itemListElement: unknown[] }).itemListElement.length, 3);
  assert.equal((authorBreadcrumb(getAuthorBySlug(SONG)!, "en") as { itemListElement: unknown[] }).itemListElement.length, 3);
});

test("a Chinese-only biography is shown, not dropped", () => {
  const a = getAuthorBySlug("u738b-u4e9e-u5357")!;
  assert.match(a.bio ?? "", /^王亞南（1901—1969）/);
  assert.equal(a.bioZh, a.bio);
});

test("an editor of an authored book is credited after the author, with their role and biography", async () => {
  const { bookCredit, getBookBySlug } = await import("@/data/books");
  const b = getBookBySlug("study-of-chinese-bureaucratic-politics")!;
  assert.equal(bookCredit(b), "王亞南 著；宋成文 整理、導讀");
  assert.deepEqual(b.authorBio.map((x) => [x.name, x.role]), [["王亞南", undefined], ["宋成文", "整理、導讀"]]);
  // Titles with only authors or only editors keep their plain credit line.
  assert.equal(bookCredit(getBookBySlug("weight-of-institutions")!), "Chengwen Song");
});

test("RIS export and JSON-LD credit the editor of an authored book", async () => {
  const { risCitation } = await import("@/lib/citation");
  const { getBookBySlug } = await import("@/data/books");
  const { bookJsonLd } = await import("@/lib/bookMetadata");
  const b = getBookBySlug("study-of-chinese-bureaucratic-politics")!;
  const ris = risCitation(b);
  assert.match(ris, /^TY {2}- BOOK\nAU {2}- 王亞南\nA2 {2}- 宋成文\nTI {2}- 中國官僚政治研究/);
  assert.match(ris, /\nSN {2}- 978-988-72442-9-5\n/);
  assert.match(ris, /\nN1 {2}- Forthcoming\n/);
  assert.ok(ris.endsWith("ER  - "));
  const ld = JSON.stringify(bookJsonLd(b, "zh-Hant"));
  assert.match(ld, /"editor":\[\{"@type":"Person","name":"宋成文"\}\]/);
  assert.match(ld, /"author":\[\{"@type":"Person","name":"王亞南"\}\]/);
});
