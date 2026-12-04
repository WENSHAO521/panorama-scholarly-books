/**
 * Guards the official catalogue against unintended change.
 *
 * tests/baseline/production-records.json is a snapshot of every published or
 * formally announced title as it stood at the PSG Books 2.0 baseline
 * (main @ 35f3d4a). Any refactor must leave these fields untouched.
 *
 * When the publisher authorises a real data change (e.g. an ISBN is
 * assigned), regenerate the snapshot deliberately and explain why in the PR:
 *   BASELINE_WRITE=1 npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { books } from "@/data/books";

const BASELINE = path.resolve("tests/baseline/production-records.json");

const PROTECTED = [
  "slug", "title", "subtitle", "titleTranslation", "authors", "editors",
  "publisher", "placeOfPublication", "publicationYear", "isbn", "eisbn", "doi",
  "language", "pages", "format", "bookType", "status", "license",
  "coverImage", "coverSize", "subjectArea",
] as const;

function snapshot() {
  return books
    .filter((b) => b.citationEligible)
    .map((b) => Object.fromEntries(PROTECTED.map((k) => [k, b[k] ?? null])))
    .sort((a, b) => String(a.slug).localeCompare(String(b.slug)));
}

test("official catalogue matches the approved baseline", () => {
  const current = snapshot();
  if (process.env.BASELINE_WRITE === "1") {
    writeFileSync(BASELINE, JSON.stringify(current, null, 2) + "\n");
    return;
  }
  const baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
  assert.deepEqual(current, baseline);
});
