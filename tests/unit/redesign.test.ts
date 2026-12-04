/** Books 2.0 redesign: new pages and feeds only use recorded data. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { faq } from "@/data/faq";
import { getAllAnnouncements } from "@/data/announcements";
import { photoCredits } from "@/data/photoCredits";
import { rss } from "@/lib/rss";
import { readdirSync } from "node:fs";

test("every FAQ answer exists in three languages and cites a site page", () => {
  for (const g of faq)
    for (const item of g.items) {
      for (const l of ["en", "zh-Hant", "zh-Hans"] as const) {
        assert.ok(item.q[l].trim(), `${item.id} q ${l}`);
        assert.ok(item.a[l].trim(), `${item.id} a ${l}`);
      }
      assert.match(item.source.href, /^\/[a-z-/]*$/);
    }
});

test("notices are listed newest first with an ISO date", () => {
  const all = getAllAnnouncements();
  assert.ok(all.length > 0);
  for (const a of all) assert.match(a.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(all.map((a) => a.date), [...all.map((a) => a.date)].sort().reverse());
});

test("rss escapes text and leaves out a date that is not on record", () => {
  const xml = rss({ title: "A & B", link: "https://x/", self: "https://x/feed.xml", description: "<d>", language: "en" }, [{ title: "T <1>", link: "https://x/b/" }]);
  assert.match(xml, /<title>A &amp; B<\/title>/);
  assert.match(xml, /<title>T &lt;1&gt;<\/title>/);
  assert.doesNotMatch(xml, /<pubDate>/);
});

test("every stock photo used on the site is credited", () => {
  const files = readdirSync("public/images/photos").filter((f) => /^[a-z-]+\.webp$/.test(f) && !/-(500|960)\.webp$/.test(f));
  const credited = new Set(photoCredits.map((c) => c.name));
  for (const f of files) assert.ok(credited.has(f.replace(/\.webp$/, "")), `${f} has no credit`);
});
