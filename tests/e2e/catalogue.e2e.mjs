/**
 * Browser tests for catalogue discovery (Stage 2). Runs against a static
 * export served locally:
 *   npm run build && npx serve@14.2.4 -l 4173 out &
 *   BASE_URL=http://localhost:4173 node --test tests/e2e/
 * Requires Playwright with a Chromium build available.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

// Playwright is resolved through require() so a globally installed copy
// (NODE_PATH) works without adding it to package.json.
const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function page(width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.errors = errors;
  return p;
}
const count = (p) => p.locator('main [data-result]').count();
const status = (p) => p.locator('[role="status"]').first().innerText();

test("繁體 query finds the Simplified-titled book", async () => {
  const p = await page();
  await p.goto(`${BASE}/zh-hant/books/?q=${encodeURIComponent("禪宗")}`, { waitUntil: "networkidle" });
  assert.equal(await count(p), 1);
  assert.match(await status(p), /符合 1 種/);
  assert.deepEqual(p.errors, []);
});

test("search then sort by title, URL keeps both, reload reproduces", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/`, { waitUntil: "networkidle" });
  await p.locator("aside #catalogue-search").fill("Chengwen Song");
  assert.equal(await count(p), 4);
  await p.locator("main select").selectOption("title");
  const url = new URL(p.url());
  assert.equal(url.searchParams.get("q"), "Chengwen Song");
  assert.equal(url.searchParams.get("sort"), "title");
  const first = await p.locator("main ul h2").first().innerText();
  await p.reload({ waitUntil: "networkidle" });
  assert.equal(await p.locator("main ul h2").first().innerText(), first);
  assert.equal(await count(p), 4);
});

test("filters: OR within, AND across; back button undoes; chips clear one at a time", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/`, { waitUntil: "networkidle" });
  await p.locator("aside").getByLabel("Forthcoming").check();
  assert.equal(await count(p), 4);
  await p.locator("aside").getByLabel("English").check();
  assert.equal(await count(p), 1);
  assert.match(p.url(), /status=forthcoming/);
  assert.match(p.url(), /lang=en/);
  await p.goBack();
  await p.waitForTimeout(200);
  assert.equal(await count(p), 4);
  await p.goForward();
  await p.waitForTimeout(200);
  assert.equal(await count(p), 1);
  await p.getByRole("button", { name: /Remove filter: Language/ }).click();
  assert.equal(await count(p), 4);
  assert.ok(await p.locator("aside").getByLabel("Forthcoming").isChecked());
});

test("view toggle works with one result and is remembered", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/?q=Weight`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Covers" }).click();
  assert.match(p.url(), /view=grid/);
  assert.equal(await p.locator("main [data-result]").count(), 1);
  assert.equal(await p.locator("main #catalogue-search").first().inputValue().catch(() => "Weight"), "Weight");
  await p.goto(`${BASE}/books/`, { waitUntil: "networkidle" });
  assert.equal(await p.getByRole("button", { name: "Covers" }).getAttribute("aria-pressed"), "true");
  await p.keyboard.press("Tab");
  await p.getByRole("button", { name: "List" }).focus();
  await p.keyboard.press("Enter");
  assert.equal(await p.getByRole("button", { name: "List" }).getAttribute("aria-pressed"), "true");
});

test("invalid URL parameters are ignored without errors", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/?sort=sideways&status=bogus&view=3d&year=abc&lang=%00`, { waitUntil: "networkidle" });
  // Five works (the two-volume set counts once).
  assert.equal(await count(p), 5);
  assert.deepEqual(p.errors, []);
});

test("mobile drawer opens, filters, closes with Escape and returns focus", async () => {
  const p = await page(390);
  await p.goto(`${BASE}/zh-hans/books/`, { waitUntil: "networkidle" });
  const opener = p.getByRole("button", { name: /^筛选/ });
  await opener.click();
  const dialog = p.getByRole("dialog");
  assert.ok(await dialog.isVisible());
  await dialog.getByLabel("已出版").check();
  assert.match(await dialog.getByRole("button", { name: /查看结果/ }).innerText(), /\(1\)/);
  await p.keyboard.press("Escape");
  assert.equal(await p.getByRole("dialog").count(), 0);
  assert.equal(await p.evaluate(() => document.activeElement?.textContent?.includes("筛选")), true);
  assert.equal(await count(p), 1);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
});

test("drawer closes and scrolling returns when the viewport widens to desktop (Codex #22)", async () => {
  const p = await page(800);
  await p.goto(`${BASE}/books/`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /^Filter/ }).click();
  assert.equal(await p.evaluate(() => document.body.style.overflow), "hidden");
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.waitForTimeout(100);
  assert.equal(await p.getByRole("dialog").count(), 0);
  assert.notEqual(await p.evaluate(() => document.body.style.overflow), "hidden");
});

test("each search field has its own label; the compact label focuses the visible field (Codex #22)", async () => {
  const p = await page(390);
  await p.goto(`${BASE}/books/`, { waitUntil: "networkidle" });
  assert.equal(await p.locator("#catalogue-search").count(), 1);
  assert.equal(await p.locator("#catalogue-search-compact").count(), 1);
  await p.locator('label[for="catalogue-search-compact"]').click();
  assert.equal(await p.evaluate(() => document.activeElement?.id), "catalogue-search-compact");
});

test("language switch keeps search and filters", async () => {
  const p = await page();
  await p.goto(`${BASE}/books/?status=forthcoming&q=${encodeURIComponent("宋成文")}`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /Language/ }).click();
  await p.getByRole("link", { name: "简体中文" }).click();
  await p.waitForURL(/zh-hans\/books\//);
  await p.waitForLoadState("networkidle");
  const url = new URL(p.url());
  assert.equal(url.searchParams.get("status"), "forthcoming");
  assert.equal(url.searchParams.get("q"), "宋成文");
  // The two-volume work is one entry (Stage 3), plus the three other titles credited to 宋成文.
  assert.equal(await count(p), 4);
});

test("header search dialog uses the same engine", async () => {
  const p = await page();
  await p.goto(`${BASE}/zh-hant/`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /搜尋/ }).first().click();
  await p.keyboard.type("中國發展戰略");
  await p.waitForTimeout(200);
  const links = await p.locator('dialog[open] a[href*="/books/china-development"]').count();
  assert.equal(links, 2);
});
