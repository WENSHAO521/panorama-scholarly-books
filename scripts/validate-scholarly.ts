/**
 * Scholarly indexing gate for the static export (out/).
 *
 * For every public book page in every language, checks the HTML a crawler
 * actually receives against the publication records:
 *   - the page exists as static HTML, is not noindex, has the right
 *     canonical URL and hreflang alternates, and is listed in sitemap.xml
 *   - it is reachable from the homepage through plain HTML links
 *   - Highwire Press and Dublin Core tags are present exactly when the
 *     edition is indexable, carry the minimum Google Scholar requires, and
 *     match the records (ISBNs, date, publisher); no journal tags
 *   - citation_pdf_url only for an authorised public file that is shipped
 *   - Schema.org Book JSON-LD parses and matches; "abstract" only for a
 *     formal abstract
 *   - a formal abstract is in the static HTML in full, outside scripts and
 *     meta tags, and not inside a hidden element
 * and, site-wide, that robots.txt and _headers do not block or noindex
 * public pages and that every sitemap URL is a real, indexable page.
 *
 * Prints a per-book acceptance report; with --report <file> also writes it
 * as Markdown (and to $GITHUB_STEP_SUMMARY in GitHub Actions).
 *
 *   npm run build && npm run validate:scholarly
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { publications } from "@/data/publications";
import { bookPages } from "@/data/books";
import { resolveBookSlug, getVolumeProducts, getSetProducts } from "@/domain/publishing/selectors";
import { canPublicDownload } from "@/domain/publishing/permissions";
import {
  buildScholarlyRecord,
  dublinCoreTags,
  highwireTags,
  type MetaTags,
  type ScholarlyRecord,
} from "@/domain/publishing/scholarly";
import { LOCALES, type Locale } from "@/lib/locale";
import { SITE_URL, urlFor } from "@/lib/seo";

const args = process.argv.slice(2);
const reportIdx = args.indexOf("--report");
const reportFile = reportIdx >= 0 ? args[reportIdx + 1] : undefined;
const out = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--report") ?? "out");

const problems: string[] = [];
const fail = (where: string, msg: string) => problems.push(`${where}: ${msg}`);

// ─── HTML helpers ───────────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", "#x27": "'", nbsp: " " };
function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (ENTITIES[e]) return ENTITIES[e];
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return m;
  });
}

function attrs(tag: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    o[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return o;
}

function metaTags(html: string): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const t of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(t[0].slice(5));
    if (!a.name || a.content === undefined) continue;
    m.set(a.name, [...(m.get(a.name) ?? []), a.content]);
  }
  return m;
}

function pathFor(route: string, locale: Locale): string {
  return urlFor(route, locale).slice(SITE_URL.length);
}

function htmlFile(urlPath: string): string {
  return path.join(out, urlPath.replace(/^\//, ""), "index.html");
}

const cache = new Map<string, string | undefined>();
function readPage(urlPath: string): string | undefined {
  if (!cache.has(urlPath)) {
    const f = htmlFile(urlPath);
    cache.set(urlPath, existsSync(f) ? readFileSync(f, "utf8") : undefined);
  }
  return cache.get(urlPath);
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const HIDING = (tag: string, a: Record<string, string>) =>
  "hidden" in a ||
  a["aria-hidden"] === "true" ||
  /display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style ?? "") ||
  /(^|\s)(sr-only|hidden|invisible)(\s|$)/.test(a.class ?? "") ||
  tag === "template" ||
  tag === "noscript" ||
  (tag === "details" && !("open" in a));

/**
 * Where the text appears in the static <body>, as visible text: outside
 * scripts, styles and meta tags, and with no hiding ancestor. Returns the
 * reason it is not visible, or undefined when it is.
 */
function visibleTextProblem(html: string, text: string): string | undefined {
  const bodyStart = html.search(/<body\b/i);
  if (bodyStart < 0) return "no <body>";
  // Walk the body, collecting decoded text per text node with its ancestors.
  const stack: { tag: string; hides: boolean }[] = [];
  let visible = "";
  let hidden = "";
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>|([^<]+)/g;
  re.lastIndex = bodyStart;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) {
      const t = decode(m[4]);
      if (stack.some((s) => s.hides)) hidden += t;
      else visible += t;
      continue;
    }
    const tag = m[2].toLowerCase();
    if (tag === "script" || tag === "style") {
      // Skip raw text of scripts and styles entirely.
      if (!m[1]) {
        const close = html.indexOf(`</${tag}`, re.lastIndex);
        re.lastIndex = close < 0 ? html.length : close;
      }
      continue;
    }
    if (m[1]) {
      const i = stack.map((s) => s.tag).lastIndexOf(tag);
      if (i >= 0) stack.length = i;
    } else if (!VOID.has(tag) && !m[3].trim().endsWith("/")) {
      stack.push({ tag, hides: HIDING(tag, attrs(m[3])) });
    }
  }
  const norm = (s: string) => s.replace(/\s+/g, " ").trim();
  if (norm(visible).includes(norm(text))) return undefined;
  if (norm(hidden).includes(norm(text))) return "only inside a hidden element";
  return "not in the static HTML body (truncated, missing or loaded by JavaScript)";
}

function jsonLd(html: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      out.push(JSON.parse(m[1]));
    } catch {
      out.push({ "@parseError": m[1].slice(0, 80) });
    }
  }
  return out;
}

const asList = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

// ─── Site-wide checks ───────────────────────────────────────────────────────

const bookPaths = bookPages.flatMap((b) => LOCALES.map((l) => pathFor(`/books/${b.slug}`, l)));
const robots = existsSync(path.join(out, "robots.txt")) ? readFileSync(path.join(out, "robots.txt"), "utf8") : "";
if (!robots) fail("/robots.txt", "missing");
{
  // Groups that apply to Google's crawlers: "*" and Googlebot.
  let applies = false;
  let lastWasAgent = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const [k, ...rest] = line.split(":");
    const v = rest.join(":").trim();
    if (/^user-agent$/i.test(k)) {
      const ua = v.toLowerCase();
      applies = (lastWasAgent && applies) || ua === "*" || ua.startsWith("googlebot");
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (applies && /^disallow$/i.test(k) && v && bookPaths.some((p) => p.startsWith(v.replace(/\*.*$/, ""))))
      fail("/robots.txt", `"Disallow: ${v}" blocks public book pages`);
  }
  if (!/^sitemap:\s*https:\/\/books\.panorama-sg\.com\/sitemap\.xml\s*$/im.test(robots)) fail("/robots.txt", "does not name the sitemap");
}

const headers = existsSync(path.join(out, "_headers")) ? readFileSync(path.join(out, "_headers"), "utf8") : "";
if (/x-robots-tag\s*:\s*[^\n]*(noindex|none)/i.test(headers)) fail("/_headers", "sets an X-Robots-Tag noindex header");

const sitemapXml = existsSync(path.join(out, "sitemap.xml")) ? readFileSync(path.join(out, "sitemap.xml"), "utf8") : "";
const sitemapUrls = new Set([...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1])));
for (const u of sitemapUrls) {
  if (!u.startsWith(SITE_URL + "/")) {
    fail("/sitemap.xml", `${u} is not on ${SITE_URL}`);
    continue;
  }
  const html = readPage(u.slice(SITE_URL.length));
  if (!html) fail("/sitemap.xml", `${u} has no exported page`);
  else if (/<meta name="robots" content="[^"]*(noindex|none)/i.test(html)) fail("/sitemap.xml", `${u} is noindex but listed`);
}

// Pages reachable from each language's homepage through plain <a href> links.
function reachable(locale: Locale, maxDepth = 10): Map<string, number> {
  const start = pathFor("", locale);
  const depth = new Map([[start, 0]]);
  let frontier = [start];
  for (let d = 1; d <= maxDepth && frontier.length; d++) {
    const next: string[] = [];
    for (const p of frontier) {
      const html = readPage(p);
      if (!html) continue;
      for (const m of html.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)/g)) {
        let href = m[1];
        if (!href.endsWith("/") && !/\.[a-z0-9]+$/i.test(href)) href += "/";
        if (!depth.has(href) && readPage(href) !== undefined) {
          depth.set(href, d);
          next.push(href);
        }
      }
    }
    frontier = next;
  }
  return depth;
}
const linkDepth = Object.fromEntries(LOCALES.map((l) => [l, reachable(l)])) as Record<Locale, Map<string, number>>;

// ─── Per page ───────────────────────────────────────────────────────────────

const JOURNAL_TAGS = ["citation_journal_title", "citation_journal_abbrev", "citation_issue", "citation_volume", "citation_issn", "citation_conference_title"];

interface Row {
  slug: string;
  record: ScholarlyRecord;
  checks: number;
  failures: number;
  maxDepth: number;
  tagCount: number;
}
const rows: Row[] = [];

function compareTags(where: string, expected: MetaTags, found: Map<string, string[]>, prefix: RegExp) {
  const names = new Set([...Object.keys(expected), ...[...found.keys()].filter((k) => prefix.test(k))]);
  for (const n of names) {
    const exp = asList(expected[n]);
    const got = found.get(n) ?? [];
    if (JSON.stringify(exp) !== JSON.stringify(got)) fail(where, `${n}: expected ${JSON.stringify(exp)}, found ${JSON.stringify(got)}`);
  }
}

for (const book of bookPages) {
  const page = resolveBookSlug(publications, book.slug);
  if (!page) {
    fail(`/books/${book.slug}/`, "no publication records");
    continue;
  }
  const record = buildScholarlyRecord(publications, page);
  const products = page.volume ? getVolumeProducts(publications, page.volume.id) : getSetProducts(publications, page.edition.id);
  const before = problems.length;
  let checks = 0;
  let tagCount = 0;
  let maxDepth = 0;
  const route = `/books/${book.slug}`;

  for (const locale of LOCALES) {
    const p = pathFor(route, locale);
    const where = p;
    const html = readPage(p);
    checks++;
    if (!html) {
      fail(where, "not exported as static HTML");
      continue;
    }
    const url = urlFor(route, locale);
    const ctx = { pageUrl: url, siteUrl: SITE_URL };

    // Indexable page: robots, canonical, hreflang, sitemap, links.
    checks += 5;
    if (/<meta name="robots" content="[^"]*(noindex|none)/i.test(html)) fail(where, "noindex");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canonical !== url) fail(where, `canonical is ${canonical ?? "missing"}, expected ${url}`);
    for (const [lang, l] of [["en", "en"], ["zh-Hant", "zh-Hant"], ["zh-Hans", "zh-Hans"], ["x-default", "en"]] as const) {
      const href = html.match(new RegExp(`<link rel="alternate" hrefLang="${lang}" href="([^"]+)"`))?.[1];
      if (href !== urlFor(route, l)) fail(where, `hreflang ${lang} is ${href ?? "missing"}`);
    }
    if (!sitemapUrls.has(url)) fail(where, "not in sitemap.xml");
    const d = linkDepth[locale].get(p);
    if (d === undefined) fail(where, "not reachable from the homepage through HTML links (10 links or fewer)");
    else maxDepth = Math.max(maxDepth, d);

    // Highwire Press and Dublin Core.
    const tags = metaTags(html);
    const hw = highwireTags(record, locale, ctx);
    const dc = dublinCoreTags(record, locale, ctx);
    tagCount = Math.max(tagCount, [...tags.keys()].filter((k) => /^(citation_|DC\.|dcterms\.)/.test(k)).reduce((n, k) => n + tags.get(k)!.length, 0));
    checks += 3;
    compareTags(where, hw, tags, /^citation_/);
    compareTags(where, dc, tags, /^(DC\.|dcterms\.)/);
    for (const j of JOURNAL_TAGS) if (tags.has(j)) fail(where, `journal tag ${j} on a book page`);

    // Independent checks against the records (not against the generator).
    const isbns = products.filter((x) => x.isbn).map((x) => x.isbn!);
    const authorised = products.filter((x) => x.format === "pdf" && canPublicDownload(x, page.edition)).map((x) => x.download!.url);
    if (record.indexable) {
      checks += 6;
      if (!tags.get("citation_title")?.[0]) fail(where, "citation_title missing");
      if (!tags.get("citation_author")?.length) fail(where, "no citation_author");
      if (!/^\d{4}(\/\d{2}(\/\d{2})?)?$/.test(tags.get("citation_publication_date")?.[0] ?? "")) fail(where, "citation_publication_date missing or malformed");
      if (!(tags.get("citation_publication_date")?.[0] ?? "").startsWith(String(page.edition.publicationYear ?? page.edition.publicationDate?.slice(0, 4))))
        fail(where, "citation_publication_date does not match the edition");
      if (JSON.stringify([...(tags.get("citation_isbn") ?? [])].sort()) !== JSON.stringify([...isbns].sort())) fail(where, "citation_isbn ≠ assigned ISBNs");
      if (tags.get("citation_publisher")?.[0] !== page.edition.publisher) fail(where, "citation_publisher ≠ edition publisher");
    } else {
      checks++;
      const leaked = [...tags.keys()].filter((k) => /^(citation_|DC\.|dcterms\.)/.test(k));
      if (leaked.length) fail(where, `not indexable (${record.notIndexed.join(", ")}) but has ${leaked.join(", ")}`);
    }
    checks++;
    const pdfTag = tags.get("citation_pdf_url")?.[0];
    if (pdfTag) {
      const rel = pdfTag.startsWith(SITE_URL) ? pdfTag.slice(SITE_URL.length) : pdfTag;
      if (!authorised.includes(rel) && !authorised.includes(pdfTag)) fail(where, `citation_pdf_url ${pdfTag} is not an authorised public download`);
      else if (rel.startsWith("/") && !existsSync(path.join(out, rel))) fail(where, `citation_pdf_url ${pdfTag} is not in the export`);
    } else if (record.indexable && authorised.length) fail(where, "authorised public PDF but no citation_pdf_url");

    // Schema.org JSON-LD.
    checks += 2;
    const ld = jsonLd(html);
    if (ld.some((x) => "@parseError" in x)) fail(where, "JSON-LD does not parse");
    const bookLd = ld.find((x) => x["@type"] === "Book" || x["@type"] === "Chapter");
    if (!bookLd) fail(where, "no Schema.org Book JSON-LD");
    else {
      if (bookLd.name !== record.title) fail(where, `JSON-LD name "${String(bookLd.name)}" ≠ "${record.title}"`);
      if (!!bookLd.abstract !== !!record.abstract) fail(where, record.abstract ? "JSON-LD lacks abstract" : "JSON-LD marks a non-scholarly text as abstract");
      if (page.edition.publicationStatus !== "published" && (bookLd.isbn || bookLd.datePublished)) fail(where, "forthcoming title has ISBN or date in JSON-LD");
      if (bookLd.url !== url) fail(where, `JSON-LD url ${String(bookLd.url)} ≠ ${url}`);
    }

    // Formal abstract: full text in static HTML, visible.
    const abstractText = record.abstract ? (locale !== "en" && record.abstract[locale]) || record.abstract.en : undefined;
    if (abstractText) {
      checks++;
      const why = visibleTextProblem(html, abstractText);
      if (why) fail(where, `formal abstract ${why}`);
      // The tag only exists when the edition is indexable (dublinCoreTags).
      if (record.indexable && tags.get("dcterms.abstract")?.[0] !== abstractText) fail(where, "dcterms.abstract ≠ the abstract shown");
    } else if (tags.has("dcterms.abstract")) fail(where, "dcterms.abstract without a formal abstract");
  }
  rows.push({ slug: book.slug, record, checks, failures: problems.length - before, maxDepth, tagCount });
}

// ─── Report ─────────────────────────────────────────────────────────────────

const yes = (b: boolean) => (b ? "yes" : "—");
const lines = [
  "## Scholarly indexing acceptance",
  "",
  `${rows.length} public book pages × ${LOCALES.length} languages · sitemap ${sitemapUrls.size} URLs · robots.txt and _headers checked`,
  "",
  "| Page | Type | Status | Scholarly tags | Formal abstract | Open full text | Commercial | Restricted | Google Books | Links from home | Checks |",
  "|---|---|---|---|---|---|---|---|---|---|---|",
  ...rows.map((r) => {
    const m = r.record.modes;
    const type = [r.record.bookType, r.record.multiVolume ? `multi-volume ${r.record.multiVolume}` : "", r.record.creators.filter((c) => c.role === "author").length > 1 ? "co-authored" : ""]
      .filter(Boolean)
      .join(", ");
    const status = r.record.isoDate ? `published ${r.record.isoDate}` : r.record.notIndexed.includes("not-published") ? "forthcoming" : "—";
    const tags = r.record.indexable ? `yes (${r.tagCount})` : `no: ${r.record.notIndexed.join(", ")}`;
    return `| \`${r.slug}\` | ${type} | ${status} | ${tags} | ${yes(m.abstractPublic)} | ${yes(m.openAccessFullText)} | ${yes(m.commercial)} | ${yes(m.restrictedDistribution)} | ${yes(m.googleBooks)} | ${r.maxDepth} | ${r.failures ? `**${r.failures} failed**` : `${r.checks} passed`} |`;
  }),
  "",
  "Crawlable and correctly tagged is not the same as included: whether and when Google Scholar lists a title is decided by Google.",
];
const report = lines.join("\n");
console.log(report);
if (reportFile) writeFileSync(reportFile, report + "\n");
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");

if (problems.length) {
  console.error(`\nvalidate-scholarly: ${problems.length} problem(s)`);
  for (const p of problems.slice(0, 80)) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`\nvalidate-scholarly: OK`);
