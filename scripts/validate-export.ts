/**
 * Release gate for the static export (out/).
 *
 * Fails if any development fixture (fictitious title, author, ISBN or DOI)
 * or any non-public record reaches HTML, JavaScript, RSC payloads or the
 * sitemap, and if any file that looks like a full-text download is shipped
 * without being an authorised public download.
 *
 *   npm run build && npm run validate:export
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { sampleBooks } from "../tests/fixtures/sample-books";
import { books, catalogue } from "@/data/books";

const out = path.resolve(process.argv[2] ?? "out");
const TEXT = /\.(html|js|txt|json|xml|css|rsc|map)$/i;
const FULLTEXT = /\.(pdf|epub)$/i;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Strings that only a leaked record would contain.
const markers = new Map<string, string>();
const add = (value: string | undefined, why: string) => {
  if (value && value.trim().length >= 4) markers.set(value, why);
};
for (const b of sampleBooks) {
  add(b.slug, `fixture slug (${b.slug})`);
  add(b.title, `fixture title (${b.slug})`);
  add(b.isbn, `fixture ISBN (${b.slug})`);
  add(b.eisbn, `fixture eISBN (${b.slug})`);
  add(b.doi, `fixture DOI (${b.slug})`);
  for (const n of [...b.authors, ...b.editors]) add(n, `fixture contributor (${b.slug})`);
}
const publicSlugs = new Set(catalogue.map((b) => b.slug));
for (const b of books.filter((x) => !publicSlugs.has(x.slug))) {
  add(b.slug, `non-public record (${b.slug})`);
  add(b.title, `non-public title (${b.slug})`);
}
// A real contributor may also appear in a fixture; never flag those.
for (const b of catalogue) for (const n of [...b.authors, ...b.editors, b.title]) markers.delete(n);

// pdfUrl/epubUrl are only set by the adapter for downloads that pass
// canPublicDownload (open access, published, licensed, public).
const authorisedDownloads = new Set(
  catalogue.flatMap((b) => [b.pdfUrl, b.epubUrl]).filter((u): u is string => !!u && u.startsWith("/")),
);

const files = walk(out);
const problems: string[] = [];

// Every authorised same-site download must actually be in the export.
for (const url of authorisedDownloads) {
  if (!existsSync(path.join(out, url))) problems.push(`${url}: authorised download is linked but missing from the export`);
}
for (const required of ["_headers", "version.json", "sitemap.xml", "robots.txt"]) {
  if (!existsSync(path.join(out, required))) problems.push(`/${required}: missing from the export`);
}
for (const file of files) {
  const rel = "/" + path.relative(out, file).split(path.sep).join("/");
  if (FULLTEXT.test(file) && !authorisedDownloads.has(rel)) {
    problems.push(`${rel}: full-text file without an authorised public download`);
    continue;
  }
  if (!TEXT.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const [needle, why] of markers) {
    if (text.includes(needle)) problems.push(`${rel}: contains ${why}: "${needle}"`);
  }
}

if (problems.length) {
  console.error(`validate-export: ${problems.length} problem(s) in ${out}`);
  for (const p of problems.slice(0, 50)) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`validate-export: ${files.length} files clean (${markers.size} fixture/non-public markers checked).`);
