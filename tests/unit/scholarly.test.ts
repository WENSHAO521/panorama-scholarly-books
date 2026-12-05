/**
 * PSG Universal Scholarly Indexing: record, Highwire Press, Dublin Core and
 * Schema.org generation. Fictitious records only, except the acceptance
 * checks on the official catalogue at the end.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildChapterRecord,
  buildScholarlyRecord,
  dublinCoreTags,
  highwireTags,
  resolveIndexingPolicy,
  schemaOrgBook,
  type ScholarlyRecord,
} from "@/domain/publishing/scholarly";
import { resolveBookSlug } from "@/domain/publishing/selectors";
import { validatePublicationSet } from "@/domain/publishing/validation";
import { toLegacyBooks } from "@/domain/publishing/migration";
import type { BookTypeId, PublicationSet } from "@/domain/publishing/types";
import { publications } from "@/data/publications";
import { bookPages } from "@/data/books";
import { bookJsonLd, bookMetadata } from "@/lib/bookMetadata";
import { fixtureIsbn, fixtureSet } from "../fixtures/publications";

const clone = (s: PublicationSet = fixtureSet): PublicationSet => structuredClone(s);
const url = { pageUrl: "https://example.test/books/x/", siteUrl: "https://example.test" };
const ctx = (r: ScholarlyRecord, forthcoming = false) => ({ ...url, bookUrl: (s: string) => `https://example.test/books/${s}/`, forthcoming, coverImage: undefined });
const rec = (s: PublicationSet, slug: string) => buildScholarlyRecord(s, resolveBookSlug(s, slug)!);
const JOURNAL = /^citation_(journal_title|journal_abbrev|issue|volume|issn|conference_title)$/;

/** A new, published title added the way an editor would: records only. */
function withNewTitle(base: PublicationSet, opts: { bookType?: BookTypeId; abstractKind?: "scholarly" | "descriptive" } = {}): PublicationSet {
  const s = clone(base);
  s.contributors.push({ id: "nt-author", slug: "nt-author", displayName: "New Author", visibility: "public", recordType: "fixture" });
  s.works.push({
    id: "nt", slug: "nt-new-title", title: "A New Title", subtitle: "Its Subtitle",
    abstract: { en: "A complete author-written abstract.", "zh-Hant": "完整的作者摘要。", "zh-Hans": "完整的作者摘要。" },
    ...(opts.abstractKind ? { abstractKind: opts.abstractKind } : {}),
    contributors: [{ contributorId: "nt-author", role: "author", order: 1 }],
    subjectIds: [], bookType: opts.bookType ?? "monograph", originalLanguage: "en", visibility: "public", recordType: "fixture",
  });
  s.editions.push({ id: "nt-ed1", workId: "nt", publicationYear: 2027, publicationDate: "2027-03-15", publicationStatus: "published",
    publisher: "Fixture Press", placeOfPublication: "Hong Kong", language: "en", citationEligible: true });
  s.volumes.push({ id: "nt-v", editionId: "nt-ed1", slug: "nt-new-title", pages: 240 });
  s.products.push({ id: "nt-pb", editionId: "nt-ed1", volumeId: "nt-v", scope: "single-volume", format: "paperback",
    isbn: fixtureIsbn("978000000777"), availability: "available", accessModel: "commercial", license: "All Rights Reserved" });
  return s;
}

// ─── New titles inherit indexing with no code change ───────────────────────

test("a newly added published title gets complete scholarly metadata from its records alone", () => {
  const s = withNewTitle(fixtureSet, { abstractKind: "scholarly" });
  assert.deepEqual(validatePublicationSet(s).filter((d) => d.level === "error"), []);
  const r = rec(s, "nt-new-title");
  assert.equal(r.indexable, true);
  const hw = highwireTags(r, "en", url);
  assert.equal(hw.citation_title, "A New Title: Its Subtitle");
  assert.deepEqual(hw.citation_author, ["New Author"]);
  assert.equal(hw.citation_publication_date, "2027/03/15");
  assert.equal(hw.citation_publisher, "Fixture Press");
  assert.deepEqual(hw.citation_isbn, [fixtureIsbn("978000000777")]);
  assert.equal(hw.citation_language, "en");
  assert.equal(hw.citation_abstract_html_url, url.pageUrl);
  assert.equal(hw.citation_pdf_url, undefined);
  const dc = dublinCoreTags(r, "zh-Hant", url);
  assert.equal(dc["DC.title"], "A New Title: Its Subtitle");
  assert.deepEqual(dc["DC.type"], ["Text", "Book"]);
  assert.equal(dc["DC.date"], "2027-03-15");
  assert.equal(dc["dcterms.abstract"], "完整的作者摘要。");
  const ld = schemaOrgBook(r, "en", ctx(r));
  assert.equal(ld["@type"], "Book");
  assert.equal(ld.abstract, "A complete author-written abstract.");
  assert.equal(ld.datePublished, "2027-03-15");
  // It also becomes a normal book page record (sitemap, catalogue, routes).
  assert.ok(toLegacyBooks(s).some((b) => b.slug === "nt-new-title"));
});

test("every supported book type is described as a book, never as a journal article", () => {
  const types: BookTypeId[] = ["monograph", "essay-collection", "edited-volume", "textbook", "reference-work", "research-report", "conference-proceedings"];
  for (const t of types) {
    const r = rec(withNewTitle(fixtureSet, { bookType: t }), "nt-new-title");
    const tags = { ...highwireTags(r, "en", url), ...dublinCoreTags(r, "en", url) };
    assert.ok(Object.keys(tags).every((k) => !JOURNAL.test(k)), t);
    assert.deepEqual(tags["DC.type"], ["Text", "Book"], t);
    assert.equal(schemaOrgBook(r, "en", ctx(r))["@type"], "Book", t);
    assert.equal(r.bookType, t);
  }
});

// ─── Abstracts ─────────────────────────────────────────────────────────────

test("an overview is only an abstract when the publisher marked it scholarly", () => {
  for (const kind of [undefined, "descriptive"] as const) {
    const r = rec(withNewTitle(fixtureSet, kind ? { abstractKind: kind } : {}), "nt-new-title");
    assert.equal(r.abstract, undefined);
    assert.equal(r.modes.abstractPublic, false);
    assert.equal(highwireTags(r, "en", url).citation_abstract_html_url, undefined);
    const dc = dublinCoreTags(r, "en", url);
    assert.equal(dc["dcterms.abstract"], undefined);
    assert.equal(dc["DC.description"], "A complete author-written abstract.");
    const ld = schemaOrgBook(r, "en", ctx(r));
    assert.equal(ld.abstract, undefined);
    assert.equal(ld.description, "A complete author-written abstract.");
  }
});

test("a volume's own abstract follows its own abstractKind", () => {
  const s = withNewTitle(fixtureSet, { abstractKind: "scholarly" });
  const v = s.volumes.find((x) => x.id === "nt-v")!;
  v.abstract = { en: "Volume blurb." };
  assert.equal(rec(s, "nt-new-title").abstract, undefined);
  v.abstractKind = "scholarly";
  assert.deepEqual(rec(s, "nt-new-title").abstract, { en: "Volume blurb." });
});

test("marking an empty abstract as scholarly is a data error", () => {
  const s = clone();
  s.works.find((w) => w.id === "fx-set")!.abstractKind = "scholarly";
  assert.ok(validatePublicationSet(s).some((d) => d.code === "scholarly-abstract-empty"));
});

// ─── Independent publication and indexing modes ────────────────────────────

test("bibliographic-only: indexed without abstract, DOI, PDF or Google Books", () => {
  const r = rec(withNewTitle(fixtureSet), "nt-new-title");
  assert.equal(r.indexable, true);
  assert.equal(r.modes.googleBooks, false);
  assert.equal(r.doi, undefined);
  assert.ok(highwireTags(r, "en", url).citation_title);
});

test("open-access full text adds citation_pdf_url; restricted or unlicensed files never do", () => {
  const s = withNewTitle(fixtureSet, { abstractKind: "scholarly" });
  s.products.push({ id: "nt-pdf", editionId: "nt-ed1", volumeId: "nt-v", scope: "single-volume", format: "pdf",
    availability: "available", accessModel: "open-access", license: "CC BY-NC-ND 4.0", download: { url: "/downloads/nt.pdf", publicAccess: true } });
  let r = rec(s, "nt-new-title");
  assert.equal(r.modes.openAccessFullText, true);
  assert.equal(r.modes.commercial, true, "the paperback is still sold: modes are independent");
  assert.equal(highwireTags(r, "en", url).citation_pdf_url, "https://example.test/downloads/nt.pdf");
  assert.equal(highwireTags(r, "en", url).citation_fulltext_world_readable, "yes");
  assert.equal(schemaOrgBook(r, "en", ctx(r)).isAccessibleForFree, true);
  s.products.find((p) => p.id === "nt-pdf")!.download!.publicAccess = false;
  r = rec(s, "nt-new-title");
  assert.equal(highwireTags(r, "en", url).citation_pdf_url, undefined);
  assert.equal(r.modes.openAccessFullText, false);
});

test("Google Books distribution is a separate switch and changes no site metadata", () => {
  const s = withNewTitle(fixtureSet, { abstractKind: "scholarly" });
  const before = rec(s, "nt-new-title");
  s.editions.find((e) => e.id === "nt-ed1")!.indexing = { googleBooks: true, googleBooksUrl: "https://books.google.com/books?id=example" };
  const after = rec(s, "nt-new-title");
  assert.equal(after.modes.googleBooks, true);
  assert.equal(after.indexable, true);
  assert.deepEqual(highwireTags(after, "en", url), highwireTags(before, "en", url));
  assert.deepEqual(validatePublicationSet(s).filter((d) => d.level === "error"), []);
  s.editions.find((e) => e.id === "nt-ed1")!.indexing = { googleBooks: false, googleBooksUrl: "http://books.google.com/x" };
  const codes = validatePublicationSet(s).map((d) => d.code);
  assert.ok(codes.includes("bad-google-books-url") && codes.includes("google-books-url-without-switch"));
});

test("site scholarly indexing defaults on and can be switched off per edition", () => {
  assert.deepEqual(resolveIndexingPolicy({ ...fixtureSet.editions[0] }), { siteScholarly: true, googleBooks: false });
  const s = withNewTitle(fixtureSet, { abstractKind: "scholarly" });
  s.editions.find((e) => e.id === "nt-ed1")!.indexing = { siteScholarly: false };
  const r = rec(s, "nt-new-title");
  assert.deepEqual(r.notIndexed, ["site-indexing-off"]);
  assert.deepEqual(highwireTags(r, "en", url), {});
  assert.deepEqual(dublinCoreTags(r, "en", url), {});
  // The public page and its Schema.org record stay; the abstract stays visible.
  assert.equal(schemaOrgBook(r, "en", ctx(r)).abstract, "A complete author-written abstract.");
});

test("forthcoming, non-citable and creator-less titles get no scholarly tags", () => {
  const f = rec(fixtureSet, "fx-forthcoming");
  assert.ok(f.notIndexed.includes("not-published"));
  assert.deepEqual(highwireTags(f, "en", url), {});
  const ld = schemaOrgBook(f, "en", ctx(f, true));
  assert.equal(ld.creativeWorkStatus, "Forthcoming");
  assert.equal(ld.datePublished, undefined);
  assert.equal(ld.isbn, undefined);
  const s = withNewTitle(fixtureSet);
  s.editions.find((e) => e.id === "nt-ed1")!.citationEligible = false;
  assert.deepEqual(rec(s, "nt-new-title").notIndexed, ["not-citation-eligible"]);
  const s2 = withNewTitle(fixtureSet);
  s2.works.find((w) => w.id === "nt")!.contributors = [];
  assert.ok(validatePublicationSet(s2).some((d) => d.code === "indexed-without-creator"));
  assert.deepEqual(rec(s2, "nt-new-title").notIndexed, ["no-creator"]);
});

// ─── Multi-volume works, edited volumes, chapters ──────────────────────────

test("multi-volume: set page and volume pages are linked books; editors are the creators", () => {
  const set = rec(fixtureSet, "fx-set");
  assert.equal(set.multiVolume, "set");
  assert.deepEqual(set.parts?.map((p) => p.slug), ["fx-set-vol1", "fx-set-vol2", "fx-set-vol3"]);
  assert.deepEqual(set.creators.map((c) => c.role), ["editor", "editor"]);
  const ld = schemaOrgBook(set, "en", ctx(set));
  assert.ok(Array.isArray(ld.hasPart) && ld.editor);
  const v = rec(fixtureSet, "fx-set-vol2");
  assert.equal(v.multiVolume, "volume");
  assert.deepEqual(v.partOf, { slug: "fx-set", title: "三卷本" });
});

test("a standalone chapter is a chapter in a book, with the book's ISBN, never a journal article", () => {
  const book = rec(withNewTitle(fixtureSet, { abstractKind: "scholarly" }), "nt-new-title");
  const ch = buildChapterRecord(book, { slug: "nt-ch1", title: "Chapter One", firstPage: "1", lastPage: "24",
    creators: [{ name: "Chapter Author", role: "author" }], abstract: { en: "Chapter abstract." }, abstractKind: "scholarly" });
  const hw = highwireTags(ch, "en", url);
  assert.equal(hw.citation_title, "Chapter One");
  assert.equal(hw.citation_inbook_title, "A New Title: Its Subtitle");
  assert.deepEqual(hw.citation_author, ["Chapter Author"]);
  assert.equal(hw.citation_firstpage, "1");
  assert.equal(hw.citation_lastpage, "24");
  assert.deepEqual(hw.citation_isbn, [fixtureIsbn("978000000777")]);
  assert.ok(Object.keys(hw).every((k) => !JOURNAL.test(k)));
  assert.deepEqual(dublinCoreTags(ch, "en", url)["DC.type"], ["Text", "Book chapter"]);
  const ld = schemaOrgBook(ch, "en", ctx(ch));
  assert.equal(ld["@type"], "Chapter");
  assert.equal(ld.abstract, "Chapter abstract.");
  assert.equal((ld.isPartOf as { name: string }).name, "A New Title: Its Subtitle");
});

// ─── Official catalogue acceptance ─────────────────────────────────────────

test("Chan essays: monograph, formal abstract, site indexing on, no Google Books, no PDF, still not for sale", () => {
  const slug = "chan-buddhism-sinicization-collected-essays-cn";
  const r = rec(publications, slug);
  assert.equal(r.bookType, "monograph");
  assert.equal(r.indexable, true);
  assert.equal(r.modes.abstractPublic, true);
  assert.equal(r.modes.googleBooks, false);
  assert.equal(r.modes.openAccessFullText, false);
  assert.equal(r.modes.restrictedDistribution, true);
  assert.equal(r.modes.commercial, false);
  assert.equal(r.pdfUrl, undefined);
  const book = bookPages.find((b) => b.slug === slug)!;
  for (const loc of ["en", "zh-Hant", "zh-Hans"] as const) {
    const other = bookMetadata(book, loc).other as Record<string, unknown>;
    assert.equal(other.citation_pdf_url, undefined);
    const shown = loc === "en" ? book.abstract : loc === "zh-Hant" ? book.abstractZh : book.abstractZhHans;
    assert.equal(other["dcterms.abstract"], shown, loc);
    assert.equal(bookJsonLd(book, loc).abstract, shown, loc);
  }
});

test("other official titles keep their overviews as descriptions, not abstracts", () => {
  for (const b of bookPages.filter((x) => x.slug !== "chan-buddhism-sinicization-collected-essays-cn")) {
    for (const loc of ["en", "zh-Hant", "zh-Hans"] as const) {
      const ld = bookJsonLd(b, loc);
      assert.equal(ld.abstract, undefined, `${b.slug} ${loc}`);
      assert.equal((bookMetadata(b, loc).other as Record<string, unknown>)["dcterms.abstract"], undefined);
    }
  }
});

test("no official page carries journal tags", () => {
  for (const b of bookPages)
    for (const loc of ["en", "zh-Hant", "zh-Hans"] as const)
      assert.ok(Object.keys(bookMetadata(b, loc).other ?? {}).every((k) => !JOURNAL.test(k)), b.slug);
});
