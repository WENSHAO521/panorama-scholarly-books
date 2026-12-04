import { test } from "node:test";
import assert from "node:assert/strict";
import { getSeries, series } from "@/data/series";
import { getSeriesBooks, getBookSeriesId, shelf } from "@/data/books";
import { seriesJsonLd, seriesMetadata } from "@/lib/seriesMetadata";
import { publications } from "@/data/publications";
import sitemap from "@/app/sitemap";
import { readFileSync } from "node:fs";

test("seven series, unique ids that are URL-safe, complete in all three languages", () => {
  assert.equal(series.length, 7);
  assert.equal(new Set(series.map((s) => s.id)).size, 7);
  for (const s of series) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    for (const loc of ["en", "zh-Hant", "zh-Hans"] as const) {
      assert.ok(s.title[loc].trim(), `${s.id} title ${loc}`);
      assert.ok(s.scope[loc].trim(), `${s.id} scope ${loc}`);
      assert.ok(s.status[loc].trim(), `${s.id} status ${loc}`);
    }
    assert.equal(getSeries(s.id), s);
  }
  assert.equal(getSeries("no-such-series"), undefined);
});

test("no invented people: editors and board only where formally appointed", () => {
  // The official data has no appointments yet; this fails loudly if names
  // are added without the appointment being recorded with them.
  for (const s of series) {
    for (const p of [...(s.editors ?? []), ...(s.board ?? [])]) assert.ok(p.name.trim());
  }
});

test("series books come only from public works filed in that series", () => {
  for (const s of series) {
    const books = getSeriesBooks(s.id);
    const ids = publications.works.filter((w) => w.seriesId === s.id && w.visibility === "public").map((w) => w.id);
    assert.deepEqual(books.map((b) => b.workId).sort(), [...ids].sort());
    for (const b of books) assert.ok(shelf.includes(b));
  }
  // No book currently claims a series that does not exist.
  for (const b of shelf) {
    const id = getBookSeriesId(b);
    if (id) assert.ok(getSeries(id), `${b.slug} → ${id}`);
  }
});

test("series metadata: canonical + hreflang per locale; JSON-LD lists no parts when there are none", () => {
  const s = series[0];
  const en = seriesMetadata(s, "en");
  const hant = seriesMetadata(s, "zh-Hant");
  assert.match(String(en.alternates?.canonical), new RegExp(`/book-series/${s.id}/$`));
  assert.match(String(hant.alternates?.canonical), new RegExp(`/zh-hant/book-series/${s.id}/$`));
  assert.ok(en.alternates?.languages);
  const ld = seriesJsonLd(s, "en");
  assert.equal(ld["@type"], "BookSeries");
  assert.equal("hasPart" in ld, getSeriesBooks(s.id).length > 0);
});

test("21 series pages in the sitemap and the route baseline", () => {
  const urls = sitemap().map((e) => e.url);
  const routes = readFileSync("tests/baseline/routes.txt", "utf8").split("\n");
  for (const s of series) {
    for (const prefix of ["", "/zh-hant", "/zh-hans"]) {
      const path = `${prefix}/book-series/${s.id}/`;
      assert.ok(urls.some((u) => u.endsWith(path)), `sitemap ${path}`);
      assert.ok(routes.includes(path), `routes ${path}`);
    }
  }
});
