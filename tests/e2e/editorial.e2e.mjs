/**
 * Browser tests for Stage 3: homepage, book page zones, multi-volume set,
 * contents. Same setup as catalogue.e2e.mjs (static export on BASE_URL).
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const SET = "china-development-strategy-policy-practice-cn";
const V1 = "china-development-strategy-policy-practice-vol1-cn";
const V2 = "china-development-strategy-policy-practice-vol2-cn";
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function page(width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  p.errors = [];
  p.on("pageerror", (e) => p.errors.push(e.message));
  return p;
}
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("homepage: featured title leads to its page; each work appears once", async () => {
  for (const loc of ["", "/zh-hant", "/zh-hans"]) {
    const p = await page();
    await p.goto(`${BASE}${loc}/`, { waitUntil: "networkidle" });
    const hrefs = await p.locator('main a[href*="/books/"]').evaluateAll((as) => as.map((a) => new URL(a.href).pathname));
    const bookLinks = hrefs.filter((h) => /\/books\/[^/]+\/$/.test(h));
    assert.ok(!bookLinks.some((h) => h.includes(V1) || h.includes(V2)), "volumes are shown as their set");
    assert.ok(bookLinks.some((h) => h.endsWith(`/books/${SET}/`)));
    await p.locator("#featured-title a").click();
    await p.waitForURL(/chan-buddhism-sinicization-collected-essays-cn/);
    assert.deepEqual(p.errors, []);
  }
});

test("set page links both volumes; volumes switch and link back to the set", async () => {
  const p = await page();
  await p.goto(`${BASE}/zh-hant/books/${SET}/`, { waitUntil: "networkidle" });
  const nav = p.getByRole("navigation", { name: "選擇分冊" });
  assert.equal(await nav.locator('[aria-current="page"]').innerText(), "整套");
  // Cover switcher shows each volume's own cover.
  const src1 = await p.locator(".bo-cover img").getAttribute("src");
  await p.getByRole("group", { name: "顯示封面" }).getByRole("button", { name: "下冊" }).click();
  const src2 = await p.locator(".bo-cover img").getAttribute("src");
  assert.notEqual(src1, src2);
  assert.match(src2, /vol2/);
  await nav.getByRole("link", { name: "下冊" }).click();
  await p.waitForURL(new RegExp(`${V2}/$`));
  assert.equal(await p.getByRole("navigation", { name: "選擇分冊" }).locator('[aria-current="page"]').innerText(), "下冊");
  assert.match(await p.locator(".bo-cover img").getAttribute("src"), /vol2/);
  await p.getByRole("navigation", { name: "導覽路徑" }).getByRole("link", { name: "中国发展战略与政策实践" }).click();
  await p.waitForURL(new RegExp(`${SET}/$`));
  assert.deepEqual(p.errors, []);
});

test("single-volume books have no volume switcher", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/weight-of-institutions/`, { waitUntil: "networkidle" });
  assert.equal(await p.getByRole("navigation", { name: "Choose a volume" }).count(), 0);
  assert.equal(await p.getByRole("group", { name: /cover/i }).count(), 0);
});

test("book page anchors resolve, and there is one primary action", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/chan-buddhism-sinicization-collected-essays-cn/`, { waitUntil: "networkidle" });
  const anchors = await p.getByRole("navigation", { name: "On this page" }).locator("a").evaluateAll((as) => as.map((a) => a.hash));
  assert.deepEqual(anchors, ["#description", "#contents", "#contributors", "#details", "#rights", "#cite", "#related"]);
  for (const h of anchors) assert.equal(await p.locator(h).count(), 1, h);
  assert.equal(await p.locator(".bo-access .btn-ink").count(), 1);
  assert.equal(await p.locator("#contents li").count(), 20);
});

test("cite block copies on the set page too", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/books/${SET}/`, { waitUntil: "networkidle" });
  await p.locator("#cite").getByRole("button", { name: /Copy/ }).click();
  const text = await p.evaluate(() => navigator.clipboard.readText());
  assert.match(text, /China|中国发展战略与政策实践/);
  assert.match(text, /Forthcoming/);
  await ctx.close();
});

test("mobile order: title, cover, editions & access, then facts; no overflow", async () => {
  for (const w of [320, 390, 768, 1024]) {
    const p = await page(w);
    await p.goto(`${BASE}/zh-hans/books/${V1}/`, { waitUntil: "networkidle" });
    const top = (sel) => p.locator(sel).evaluate((el) => el.getBoundingClientRect().top);
    const [h, c, a, f] = [await top(".bo-head"), await top(".bo-cover"), await top(".bo-access"), await top(".bo-facts")];
    if (w < 768) assert.ok(h < c && c < a && a < f, `${w}: ${[h, c, a, f]}`);
    assert.equal(await overflow(p), 0, `overflow at ${w}`);
  }
});

// ─── Stage 4: series pages ──────────────────────────────────────────────────

test("series overview links to every series page; each page renders in three languages", async () => {
  for (const loc of ["", "/zh-hant", "/zh-hans"]) {
    const p = await page(390);
    await p.goto(`${BASE}${loc}/book-series/`, { waitUntil: "networkidle" });
    const hrefs = await p.$$eval("main h2 a", (as) => as.map((a) => a.getAttribute("href")));
    assert.equal(hrefs.length, 7, `${loc} overview`);
    for (const href of hrefs) {
      assert.match(href, new RegExp(`^${loc}/book-series/[a-z0-9-]+/$`));
      const r = await p.goto(`${BASE}${href}`, { waitUntil: "networkidle" });
      assert.equal(r.status(), 200, href);
      assert.equal(await p.locator("h1").count(), 1, href);
      assert.ok(await p.locator('a[href^="mailto:"]').count(), `${href} proposal link`);
      assert.ok((await overflow(p)) <= 0, `${href} overflow at 390`);
      const ld = await p.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent)));
      assert.ok(ld.flat().some((x) => x["@type"] === "BookSeries"), `${href} JSON-LD`);
    }
    assert.deepEqual(p.errors, []);
  }
});

test("old series anchors still land on the overview", async () => {
  const p = await page();
  const r = await p.goto(`${BASE}/book-series/#panorama-studies-education`, { waitUntil: "networkidle" });
  assert.equal(r.status(), 200);
  assert.equal(await p.locator("#panorama-studies-education").count(), 1);
});

// ─── Stage 4: contributors and structured data ──────────────────────────────

test("one author page for 宋成文 / Chengwen Song; the old URL still works", async () => {
  const p = await page(390);
  const r = await p.goto(`${BASE}/authors/u5b8b-u6210-u6587/`, { waitUntil: "networkidle" });
  assert.equal(r.status(), 200);
  const hrefs = await p.$$eval('main a[href*="/books/"]', (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  assert.ok(hrefs.some((h) => h.includes("weight-of-institutions")));
  assert.ok(hrefs.some((h) => h.includes("china-development-strategy-policy-practice-cn")));
  assert.ok(!hrefs.some((h) => h.includes("-vol")), "volumes listed separately");
  assert.ok((await overflow(p)) <= 0);
  const old = await p.goto(`${BASE}/zh-hant/authors/chengwen-song/`, { waitUntil: "networkidle" });
  assert.equal(old.status(), 200);
  assert.match(await p.getAttribute('link[rel="canonical"]', "href"), /\/zh-hant\/authors\/u5b8b-u6210-u6587\/$/);
  // The English book page links the printed romanized name to the same page.
  await p.goto(`${BASE}/books/weight-of-institutions/`, { waitUntil: "networkidle" });
  assert.equal(await p.locator('a[href="/authors/u5b8b-u6210-u6587/"]').count() > 0, true);
  assert.deepEqual(p.errors, []);
});

test("breadcrumb JSON-LD on book, series and author pages", async () => {
  const p = await page();
  for (const path of ["/books/china-development-strategy-policy-practice-vol1-cn/", "/zh-hant/book-series/panorama-studies-education/", "/zh-hans/authors/u91ca-u5ef6-u6657/"]) {
    await p.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    const ld = await p.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent)));
    const crumbs = ld.find((x) => x["@type"] === "BreadcrumbList");
    assert.ok(crumbs, path);
    assert.ok(crumbs.itemListElement.at(-1).item.endsWith(path), path);
    const hreflang = await p.$$eval('link[rel="alternate"][hreflang]', (ls) => ls.map((l) => l.getAttribute("hreflang")));
    for (const h of ["en", "zh-Hant", "zh-Hans", "x-default"]) assert.ok(hreflang.includes(h), `${path} ${h}`);
  }
});
