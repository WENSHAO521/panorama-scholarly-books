/** P0-01: official records and development fixtures are fully separated. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { books, catalogue, getBookBySlug } from "@/data/books";
import { getAllAuthors } from "@/data/authors";
import { sampleBooks } from "../fixtures/sample-books";

test("the official data source holds production records only", () => {
  assert.ok(books.length > 0);
  for (const b of books) assert.equal(b.recordType, "production", b.slug);
});

test("fixtures remain available for tests and are all marked as fixtures", () => {
  assert.ok(sampleBooks.length >= 10);
  for (const b of sampleBooks) assert.equal(b.recordType, "fixture", b.slug);
});

test("no fixture slug, title or ISBN is reachable through the public catalogue", () => {
  const publicSlugs = new Set(catalogue.map((b) => b.slug));
  const publicIsbns = new Set(catalogue.flatMap((b) => [b.isbn, b.eisbn]).filter(Boolean));
  for (const f of sampleBooks) {
    assert.ok(!publicSlugs.has(f.slug), f.slug);
    assert.equal(getBookBySlug(f.slug), undefined, f.slug);
    if (f.isbn) assert.ok(!publicIsbns.has(f.isbn), f.isbn);
  }
});

test("the author directory lists contributors of public titles only", () => {
  const realNames = new Set(catalogue.flatMap((b) => [...b.authors, ...b.editors]));
  for (const a of getAllAuthors()) assert.ok(realNames.has(a.name), a.name);
});

test("the public catalogue keeps every official record", () => {
  const baseline = JSON.parse(readFileSync("tests/baseline/production-records.json", "utf8")) as { slug: string }[];
  const publicSlugs = new Set(catalogue.map((b) => b.slug));
  for (const r of baseline) assert.ok(publicSlugs.has(r.slug), r.slug);
});

test("application code never imports test fixtures or the old sample switch", () => {
  const walk = (d: string): string[] =>
    readdirSync(d).flatMap((n) => {
      const p = path.join(d, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  for (const file of walk("src")) {
    const text = readFileSync(file, "utf8");
    assert.ok(!/from\s+["'][^"']*(tests\/fixtures|sample-books)/.test(text), `${file} imports fixtures`);
    assert.ok(!text.includes("NEXT_PUBLIC_SHOW_SAMPLE_BOOKS"), `${file} reads the sample switch`);
  }
});
