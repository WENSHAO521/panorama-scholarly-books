/** P1-05 search engine and P0-04 / P1-04 query pipeline. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { searchCatalogue, catalogueEntries, searchDocuments, catalogueVocabulary } from "@/lib/catalogue";
import { normalizeText, toSimplified, normalizeIdentifier, nameVariants } from "@/lib/search/normalize";
import { buildSearchDocuments, search } from "@/lib/search/engine";
import {
  runQuery, parseQuery, serializeQuery, emptyFilters, facetOptions, buildEntries, applyFilters, effectiveSort,
  type CatalogueQuery,
} from "@/lib/catalogueQuery";
import { books } from "@/data/books";
import { fixtureSet, fixtureIsbn } from "../fixtures/publications";

const CHAN = "chan-buddhism-sinicization-collected-essays-cn";
const V1 = "china-development-strategy-policy-practice-vol1-cn";
const V2 = "china-development-strategy-policy-practice-vol2-cn";
const SET = "china-development-strategy-policy-practice-cn";
const WOI = "weight-of-institutions";
const SCBP = "study-of-chinese-bureaucratic-politics";
const CRM = "century-of-reform-modern-china-1912-2022";
const q = (text: string, over: Partial<CatalogueQuery> = {}): CatalogueQuery => ({ q: text, filters: emptyFilters(), ...over });

// ─── Normalisation ──────────────────────────────────────────────────────────

test("normalisation: NFKC, case, full-width, Traditional → Simplified, punctuation", () => {
  assert.equal(normalizeText("Ｔｈｅ  WEIGHT"), "the weight");
  assert.equal(toSimplified("禪宗與佛教中國化"), "禅宗与佛教中国化");
  assert.equal(normalizeText("《中國發展戰略》"), "中国发展战略");
  assert.equal(normalizeText("Café"), "cafe");
  assert.equal(normalizeIdentifier("978-988-72442-0-2"), "9789887244202");
  assert.equal(normalizeIdentifier("https://doi.org/10.1234/ABC"), "10.1234/abc");
  assert.deepEqual(nameVariants("Chengwen Song"), ["chengwen song", "song chengwen"]);
});

// ─── Spec test cases against the official catalogue ─────────────────────────

const cases: [string, string[]][] = [
  ["禅宗", [CHAN]],
  ["禪宗", [CHAN]],
  ["中国发展战略", [V1, V2]],
  ["中國發展戰略", [V1, V2]],
  ["宋成文", [V1, V2, WOI, CRM, SCBP]],
  ["Chengwen Song", [V1, V2, WOI, CRM, SCBP]],
  ["Song Chengwen", [V1, V2, WOI, CRM, SCBP]],
  ["The Weight of Institutions", [WOI]],
  ["978-988-72442-0-2", [CHAN]],
  ["9789887244202", [CHAN]],
  ["9789887244219", [CHAN]],
  ["Essays on Chan Buddhism", [CHAN]],
  ["China's Development Strategy", [V1, V2]],
  ["釋延晗", [CHAN]],
  ["Shi Yanhan", [CHAN]],
  ["近代中國的百年改革史", [CRM]],
  ["近代中国的百年改革史", [CRM]],
  ["中國官僚政治研究", [SCBP]],
  ["中国官僚政治研究", [SCBP]],
  ["王亞南", [SCBP]],
  ["劉樂源", [CRM]],
  ["刘乐源", [CRM]],
  ["Leyuan Liu", [CRM]],
  ["Liu Leyuan", [CRM]],
  ["禪宗研究", []],
];
for (const [query, expected] of cases) {
  test(`search "${query}"`, () => {
    assert.deepEqual(searchCatalogue(query).sort(), [...expected].sort());
  });
}

test("exact title outranks partial; exact contributor outranks abstract mention", () => {
  assert.equal(searchCatalogue("The Weight of Institutions")[0], WOI);
  // 宋成文 is an editor of both volumes and an author of WOI and CRM; all exact.
  assert.equal(searchCatalogue("宋成文").length, 5);
});

test("empty and special-character queries do not throw and return nothing", () => {
  for (const s of ["", "   ", "***", "(", "\\", "%%", "《》", "?q=1&x"]) assert.deepEqual(searchCatalogue(s), []);
});

test("search never changes the official text", () => {
  const before = JSON.stringify(books);
  searchCatalogue("禪宗");
  searchCatalogue("中國發展戰略");
  assert.equal(JSON.stringify(books), before);
});

// ─── Fixtures: multi-volume / multi-format ISBN, ranking ────────────────────

test("every product ISBN of a multi-volume set is searchable, with or without hyphens", () => {
  const docs = buildSearchDocuments(fixtureSet);
  assert.deepEqual(search(docs, fixtureIsbn("979800000012")).map((h) => h.slug), ["fx-set-vol2"]);
  assert.deepEqual(search(docs, fixtureIsbn("979800000012").replace(/-/g, "")).map((h) => h.slug), ["fx-set-vol2"]);
  assert.deepEqual(search(docs, fixtureIsbn("979800000010")).map((h) => h.slug).sort(), ["fx-set-vol1", "fx-set-vol2", "fx-set-vol3"]);
  assert.deepEqual(search(docs, fixtureIsbn("979800000003")).map((h) => h.slug), ["fx-single"]);
});

test("aliases are searchable; ISBN match outranks everything", () => {
  const docs = buildSearchDocuments(fixtureSet);
  assert.ok(search(docs, "Wei Wang").map((h) => h.slug).includes("fx-single"));
  const hits = search(docs, fixtureIsbn("979800000001"));
  assert.equal(hits[0].slug, "fx-single");
  assert.ok(hits[0].score >= 1000);
});

test("title match outranks abstract match", () => {
  const docs = buildSearchDocuments(fixtureSet);
  const s = structuredClone(fixtureSet);
  s.works.find((w) => w.id === "fx-oa")!.abstract = { en: "Mentions Two Editions in passing." };
  const hits = search(buildSearchDocuments(s), "Two Editions");
  const oa = hits.findIndex((h) => h.slug === "fx-oa");
  assert.ok(oa > 0, "abstract match is found but ranked after title matches");
  assert.ok(hits.slice(0, oa).every((h) => h.slug.startsWith("fx-editions")));
  assert.ok(docs.length > 0);
});

// ─── P0-04: sort after search ───────────────────────────────────────────────

test("with a query, the default sort is relevance", () => {
  assert.equal(effectiveSort(q("宋成文")), "relevance");
  assert.equal(effectiveSort(q("")), "newest");
  assert.equal(effectiveSort(q("", { sort: "relevance" })), "newest");
});

test("an explicit sort is honoured after searching", () => {
  const entries = buildEntries(fixtureSet);
  const docs = buildSearchDocuments(fixtureSet);
  const newest = runQuery(entries, docs, q("Ada Lee", { sort: "newest" })).map((e) => e.year);
  assert.deepEqual(newest, [...newest].sort((a, b) => b! - a!));
  const oldest = runQuery(entries, docs, q("Ada Lee", { sort: "oldest" })).map((e) => e.year);
  assert.deepEqual(oldest, [...oldest].sort((a, b) => a! - b!));
  const titles = runQuery(entries, docs, q("Ada Lee", { sort: "title" })).map((e) => e.title);
  assert.deepEqual(titles, [...titles].sort((a, b) => a.localeCompare(b, "en")));
  assert.ok(newest.length >= 3);
});

test("equal years fall back to a stable title order", () => {
  const entries = buildEntries(fixtureSet);
  const a = runQuery(entries, [], q("", { sort: "newest" })).map((e) => e.slug);
  const b = runQuery([...entries].reverse(), [], q("", { sort: "newest" })).map((e) => e.slug);
  assert.deepEqual(a, b);
});

test("the official catalogue sorts by the chosen key with a query (search no longer bypasses sorting)", () => {
  const res = runQuery(catalogueEntries, searchDocuments, q("宋成文", { sort: "title" }), "zh-Hans").map((e) => e.slug);
  assert.deepEqual(res, [WOI, SET, CRM, SCBP].sort((x, y) => catalogueEntries.find((e) => e.slug === x)!.title.localeCompare(catalogueEntries.find((e) => e.slug === y)!.title, "zh-Hans")));
});

// ─── P1-07: a multi-volume work is one catalogue entry ─────────────────────

test("the two volumes are browsed as one work, and each volume ISBN still finds it", () => {
  const set = catalogueEntries.filter((e) => e.workId === "china-development-strategy-policy-practice");
  assert.deepEqual(set.map((e) => e.slug), [SET]);
  assert.deepEqual(set[0].memberSlugs, [V1, V2]);
  const entries = buildEntries(fixtureSet);
  const docs = buildSearchDocuments(fixtureSet);
  for (const isbn of ["979800000011", "979800000012", "979800000013", "979800000010"]) {
    assert.deepEqual(runQuery(entries, docs, q(fixtureIsbn(isbn))).map((e) => e.slug), ["fx-set"], isbn);
  }
});

// ─── P1-04: filters ─────────────────────────────────────────────────────────

test("OR within a dimension, AND across dimensions", () => {
  const entries = buildEntries(fixtureSet);
  const f = emptyFilters();
  f.type = ["monograph", "textbook"];
  assert.deepEqual(applyFilters(entries, f).map((e) => e.workId).sort(), ["fx-editions", "fx-editions", "fx-forthcoming", "fx-single"]);
  f.status = ["forthcoming"];
  assert.deepEqual(applyFilters(entries, f).map((e) => e.slug), ["fx-forthcoming"]);
});

test("format, open access, availability and year filters", () => {
  const entries = buildEntries(fixtureSet);
  const f = emptyFilters();
  f.format = ["hardcover"];
  assert.deepEqual(applyFilters(entries, f).map((e) => e.slug), ["fx-single"]);
  const g = emptyFilters(); g.access = ["open"];
  assert.deepEqual(applyFilters(entries, g).map((e) => e.slug), ["fx-oa"]);
  const h = emptyFilters(); h.availability = ["out-of-stock"];
  // The set entry carries every volume's availability.
  assert.deepEqual(applyFilters(entries, h).map((e) => e.slug), ["fx-set"]);
  const y = emptyFilters(); y.year = ["2019"];
  assert.deepEqual(applyFilters(entries, y).map((e) => e.slug), ["fx-editions-1st"]);
});

test("facets list only dimensions that can narrow the result", () => {
  const facets = facetOptions(catalogueEntries);
  assert.ok(facets.status, "published vs forthcoming");
  assert.ok(facets.lang, "en vs zh-Hans");
  assert.equal(facets.access, undefined, "no open-access titles");
  assert.deepEqual(facets.series?.map((f) => f.value), ["panorama-scholarly-classics"], "only the series that has a title");
});

test("filters never expose non-public records", () => {
  const s = structuredClone(fixtureSet);
  s.works.find((w) => w.id === "fx-single")!.visibility = "draft";
  assert.ok(!buildEntries(s).some((e) => e.workId === "fx-single"));
});

// ─── URL state ──────────────────────────────────────────────────────────────

test("URL round trip", () => {
  const query: CatalogueQuery = { q: "宋成文", filters: { ...emptyFilters(), status: ["forthcoming"], lang: ["zh-Hans", "en"] }, sort: "oldest", view: "grid" };
  const back = parseQuery(new URLSearchParams(serializeQuery(query)), catalogueVocabulary);
  assert.deepEqual(back, query);
});

test("invalid URL parameters are dropped, never thrown on", () => {
  const p = new URLSearchParams("q=x&status=bogus,forthcoming&sort=sideways&view=3d&year=abc&subject=%00&lang=klingon");
  const r = parseQuery(p, catalogueVocabulary);
  assert.deepEqual(r.filters.status, ["forthcoming"]);
  assert.equal(r.sort, undefined);
  assert.equal(r.view, undefined);
  assert.deepEqual(r.filters.year, []);
  assert.deepEqual(r.filters.lang, []);
});

test("old shared links with English labels still work", () => {
  const r = parseQuery(new URLSearchParams("lang=Chinese (Simplified)&type=Edited Volume&subject=Public Policy"), catalogueVocabulary);
  assert.deepEqual(r.filters.lang, ["zh-Hans"]);
  assert.deepEqual(r.filters.type, ["edited-volume"]);
  assert.deepEqual(r.filters.subject, ["public-policy"]);
});

test("default sort is omitted from the URL; an explicit non-default sort is kept", () => {
  assert.equal(serializeQuery(q("abc", { sort: "relevance" })), "q=abc");
  assert.equal(serializeQuery(q("abc", { sort: "newest" })), "q=abc&sort=newest");
  assert.equal(serializeQuery(q("", { sort: "newest" })), "");
});

test("an exact DOI finds its book, with or without a resolver prefix (Codex #22)", () => {
  const s = structuredClone(fixtureSet);
  s.editions.find((e) => e.id === "fx-oa-ed1")!.doi = "10.1234/ABC";
  const d = buildSearchDocuments(s);
  for (const q of ["10.1234/ABC", "10.1234/abc", "https://doi.org/10.1234/ABC", "doi:10.1234/ABC"]) {
    assert.deepEqual(search(d, q).map((h) => h.slug), ["fx-oa"], q);
  }
});
