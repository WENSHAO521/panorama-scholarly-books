/** Stage 3: homepage selection (P1-01/02), set pages (P1-07), contents (P1-08). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { getFeaturedWorks, getHomeSections, selectFeatured } from "@/domain/publishing/selectors";
import { toLegacySetBooks, toLegacyBooks } from "@/domain/publishing/migration";
import type { PublicationSet, TocNode } from "@/domain/publishing/types";
import { publications } from "@/data/publications";
import { featuredPublications } from "@/data/featured";
import { bookPages, catalogue, getFeatureBook, getSetVolumes, resolveFeatureBook, setBooks, shelf } from "@/data/books";
import { getVolumeNav } from "@/lib/catalogue";
import { countNodes, hasPageLabels, isCollapsible, maxDepth, tocTitle } from "@/lib/toc";
import { fixtureSet } from "../fixtures/publications";

const SET = "china-development-strategy-policy-practice-cn";
const V1 = "china-development-strategy-policy-practice-vol1-cn";
const V2 = "china-development-strategy-policy-practice-vol2-cn";
const clone = (): PublicationSet => structuredClone(fixtureSet);

// ─── Featured publication ──────────────────────────────────────────────────

test("the configured feature is used when it is public", () => {
  const f = selectFeatured(publications, featuredPublications)!;
  assert.equal(f.source, "configured");
  assert.equal(f.work.id, "chan-buddhism-sinicization-essays");
});

test("disabled, unknown, non-public or withdrawn features fall back in order", () => {
  const s = clone();
  assert.deepEqual(getFeaturedWorks(s, [{ workId: "nope", enabled: true }, { workId: "fx-oa", enabled: false }]), []);
  s.works.find((w) => w.id === "fx-oa")!.visibility = "draft";
  assert.deepEqual(getFeaturedWorks(s, [{ workId: "fx-oa", enabled: true }]), []);
  // Fallback 1: newest published work.
  const f = selectFeatured(s, [{ workId: "fx-oa", enabled: true }])!;
  assert.equal(f.source, "latest-published");
  assert.equal(f.edition.publicationStatus, "published");
  // Fallback 2: only a forthcoming work left.
  const g = clone();
  g.works = g.works.filter((w) => w.id === "fx-forthcoming");
  const h = selectFeatured(g, [])!;
  assert.equal(h.source, "forthcoming");
  assert.equal(h.work.id, "fx-forthcoming");
  // Nothing at all.
  assert.equal(selectFeatured({ ...g, works: [] }, []), undefined);
});

test("priority orders configured features; a named volume must exist", () => {
  const s = clone();
  const list = getFeaturedWorks(s, [
    { workId: "fx-single", enabled: true, priority: 2 },
    { workId: "fx-oa", enabled: true, priority: 1 },
    { workId: "fx-set", enabled: true, volumeId: "missing" },
  ]);
  assert.deepEqual(list.map((x) => x.work.id), ["fx-oa", "fx-single"]);
});

// ─── Homepage sections ─────────────────────────────────────────────────────

test("homepage sections: status-derived, no work twice, featured excluded", () => {
  const h = getHomeSections(publications, featuredPublications);
  assert.deepEqual(h.published.map((w) => w.id), []);
  assert.deepEqual(h.forthcoming.map((w) => w.id).sort(), ["century-of-reform-modern-china", "china-development-strategy-policy-practice", "study-of-chinese-bureaucratic-politics", "weight-of-institutions"]);
  const all = [h.featured!.work.id, ...h.published.map((w) => w.id), ...h.forthcoming.map((w) => w.id)];
  assert.equal(new Set(all).size, all.length);
});

test("draft works never reach the homepage sections", () => {
  const s = clone();
  s.works.find((w) => w.id === "fx-forthcoming")!.visibility = "draft";
  const h = getHomeSections(s, []);
  assert.ok(![...h.published, ...h.forthcoming].some((w) => w.id === "fx-forthcoming"));
});

test("an empty catalogue yields no feature and empty sections", () => {
  const h = getHomeSections({ ...clone(), works: [] }, featuredPublications);
  assert.equal(h.featured, undefined);
  assert.equal(h.published.length + h.forthcoming.length + h.openAccess.length, 0);
});

// ─── Multi-volume set pages ────────────────────────────────────────────────

test("the two-volume work has one set page; both volume URLs remain", () => {
  assert.deepEqual(setBooks.map((b) => b.slug), [SET]);
  const pages = bookPages.map((b) => b.slug);
  for (const s of [SET, V1, V2]) assert.ok(pages.includes(s), s);
  assert.deepEqual(getSetVolumes(setBooks[0]).map((b) => b.slug), [V1, V2]);
});

test("the shelf lists each work once, the set in place of its volumes", () => {
  const slugs = shelf.map((b) => b.slug);
  assert.ok(slugs.includes(SET) && !slugs.includes(V1) && !slugs.includes(V2));
  assert.equal(shelf.length, 5);
  assert.equal(catalogue.length, 6);
});

test("the set record copies no volume's ISBN, pages or abstract", () => {
  const set = setBooks[0];
  assert.equal(set.title, "中国发展战略与政策实践");
  assert.equal(set.isbn, "");
  assert.equal(set.pages, undefined);
  assert.equal(set.abstract, "");
  assert.deepEqual(set.tableOfContents, []);
});

test("set records in fixtures: own set ISBN, never a volume's", () => {
  const [set] = toLegacySetBooks(clone());
  assert.equal(set.slug, "fx-set");
  const volIsbns = toLegacyBooks(clone()).filter((b) => b.workId === "fx-set").map((b) => b.isbn);
  assert.ok(!volIsbns.includes(set.isbn));
  assert.match(set.isbn, /^979-?8/);
});

test("volume switcher: volumes in order, current marked, set link only where a set page exists", () => {
  const n1 = getVolumeNav(V1)!;
  assert.deepEqual(n1.volumes.map((v) => v.slug), [V1, V2]);
  assert.equal(n1.currentId, "china-development-strategy-policy-practice-ed1-v1");
  assert.equal(n1.setSlug, SET);
  assert.equal(getVolumeNav(SET)!.currentId, undefined);
  assert.equal(getVolumeNav("weight-of-institutions"), undefined);
  assert.equal(getVolumeNav("chan-buddhism-sinicization-collected-essays-cn"), undefined);
});

test("legacy volume records are unchanged by the set pages", () => {
  // Volume pages keep their own ISBN and covers.
  const v1 = catalogue.find((b) => b.slug === V1)!;
  const v2 = catalogue.find((b) => b.slug === V2)!;
  assert.notEqual(v1.coverImage, v2.coverImage);
  assert.equal(v1.volumeSlugs, undefined);
});

// ─── Hierarchical contents ─────────────────────────────────────────────────

/** Six parts, eighteen chapters, sections under each chapter, roman front matter. */
function complexToc(): TocNode[] {
  const parts: TocNode[] = Array.from({ length: 6 }, (_, p) => ({
    id: `p${p + 1}`,
    type: "part",
    title: `第${"一二三四五六"[p]}编`,
    children: [
      { id: `p${p + 1}-intro`, type: "part-introduction", title: "编首语", pageLabel: String(p * 60 + 1) },
      ...Array.from({ length: 3 }, (_, c): TocNode => ({
        id: `p${p + 1}c${c + 1}`,
        type: "chapter",
        title: `第${p * 3 + c + 1}章`,
        pageLabel: String(p * 60 + c * 20 + 3),
        children: [{ id: `p${p + 1}c${c + 1}s1`, type: "section", title: "一、问题的提出", pageLabel: String(p * 60 + c * 20 + 4) }],
      })),
    ],
  }));
  return [
    { id: "pref", type: "preface", title: "序言", pageLabel: "iii" },
    { id: "intro", type: "introduction", title: "导论", pageLabel: "ix" },
    ...parts,
    { id: "bib", type: "bibliography", title: "参考文献", pageLabel: "361" },
    { id: "idx", type: "index", title: "索引", pageLabel: "379" },
  ];
}

test("six parts / eighteen chapters: counted, nested, collapsible, order kept", () => {
  const toc = complexToc();
  assert.equal(countNodes(toc), 2 + 6 * (2 + 3 * 2) + 2);
  assert.equal(maxDepth(toc), 3);
  assert.ok(isCollapsible(toc));
  assert.deepEqual(toc.map((n) => n.type).slice(0, 3), ["preface", "introduction", "part"]);
  assert.equal(toc[0].pageLabel, "iii");
});

test("a flat contents list is never collapsible and shows no page numbers it lacks", () => {
  const chan = publications.volumes.find((v) => v.slug === "chan-buddhism-sinicization-collected-essays-cn")!.tableOfContents!;
  assert.equal(isCollapsible(chan), false);
  assert.equal(hasPageLabels(chan), false);
  assert.equal(chan.length, 20);
});

test("entry titles: original on the book's language page, publisher translation elsewhere", () => {
  const n: TocNode = { id: "x", type: "chapter", title: "雪庭福裕的感恩观", titleTranslations: { "zh-Hant": "雪庭福裕的感恩觀", en: "Xueting Fuyu's View of Gratitude" } };
  assert.deepEqual(tocTitle(n, "zh-Hans", "zh-Hans"), { text: "雪庭福裕的感恩观", lang: "zh-Hans" });
  assert.deepEqual(tocTitle(n, "zh-Hant", "zh-Hans"), { text: "雪庭福裕的感恩觀", lang: "zh-Hant" });
  assert.deepEqual(tocTitle(n, "en", "zh-Hans"), { text: "Xueting Fuyu's View of Gratitude", lang: "en" });
  const bare: TocNode = { id: "y", type: "other", title: "后记" };
  assert.deepEqual(tocTitle(bare, "en", "zh-Hans"), { text: "后记", lang: "zh-Hans" });
});

// ─── Codex review fixes (PR #24) ────────────────────────────────────────────

test("set licence: open-access set product wins over an all-rights-reserved print set product", () => {
  const set = clone();
  set.products.push({ id: "fx-set-oa-pdf", editionId: "fx-set-ed1", scope: "complete-set", format: "pdf", availability: "available", accessModel: "open-access", license: "CC BY-NC-ND 4.0", download: { url: "/downloads/fx-set.pdf", publicAccess: true } });
  const [rec] = toLegacySetBooks(set);
  assert.equal(rec.license, "CC BY-NC-ND 4.0");
  assert.ok(rec.format.includes("Open Access"));
});

test("set licence: without set products, members are the fallback, open access first", () => {
  const set = clone();
  set.products = set.products.filter((p) => p.scope !== "complete-set");
  set.products.push({ id: "fx-set-v1-oa", editionId: "fx-set-ed1", volumeId: "fx-set-v1", scope: "single-volume", format: "pdf", availability: "available", accessModel: "open-access", license: "CC BY-NC-ND 4.0", download: { url: "/downloads/fx-set-v1.pdf", publicAccess: true } });
  assert.equal(toLegacySetBooks(set)[0].license, "CC BY-NC-ND 4.0");
});

test("featured book follows the configured edition, not the newest one", () => {
  const set = clone();
  const volumes = toLegacyBooks(set);
  const sets = toLegacySetBooks(set);
  const shelfRecs = [...volumes].sort((a, b) => (b.publicationYear ?? 0) - (a.publicationYear ?? 0));
  const sel = selectFeatured(set, [{ workId: "fx-editions", editionId: "fx-editions-ed1", enabled: true, priority: 1 }])!;
  assert.equal(sel.edition.id, "fx-editions-ed1");
  const book = resolveFeatureBook({ sets, volumes, shelf: shelfRecs }, sel)!;
  assert.equal(book.editionId, "fx-editions-ed1");
  assert.equal(book.slug, "fx-editions-1st");
  // A multi-volume edition resolves to its set page; a volume to that volume.
  const setSel = selectFeatured(set, [{ workId: "fx-set", enabled: true }])!;
  assert.equal(resolveFeatureBook({ sets, volumes, shelf: shelfRecs }, setSel)!.slug, "fx-set");
  const volSel = selectFeatured(set, [{ workId: "fx-set", volumeId: "fx-set-v2", enabled: true }])!;
  assert.equal(resolveFeatureBook({ sets, volumes, shelf: shelfRecs }, volSel)!.slug, "fx-set-vol2");
});

test("official featured book resolves to its own edition", () => {
  const sel = selectFeatured(publications, featuredPublications)!;
  const book = getFeatureBook(sel)!;
  assert.equal(book.workId, sel.work.id);
  assert.equal(book.editionId, sel.edition.id);
});
