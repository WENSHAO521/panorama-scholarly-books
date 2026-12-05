/** One corner rule for the whole site: panels square, controls 2px. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files(p, out);
    else if (/\.(tsx|ts|css)$/.test(name)) out.push(p);
  }
  return out;
}

test("the theme defines only the panel and control radii", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /--radius-\*: initial;/);
  assert.match(css, /--radius-panel: 0px;/);
  assert.match(css, /--radius-control: 2px;/);
  assert.match(css, /--radius-cover: 0px;/);
  const defined = [...css.matchAll(/--radius-([a-z]+):/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(defined)].sort(), ["control", "cover", "panel"]);
});

test("components use rounded-panel or rounded-control, never other radii", () => {
  const bad = /(?<![\w-])rounded(?:-(?:xs|sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\]))?(?![\w-])/g;
  const allowed = /^(var\(--radius-(panel|control|cover)\)|inherit|0)$/;
  const hits: string[] = [];
  for (const f of files("src")) {
    if (f.includes("/data/")) continue;
    const src = readFileSync(f, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/::-webkit-scrollbar-thumb[^}]*\}/g, "");
    for (const m of src.matchAll(bad)) hits.push(`${f}: ${m[0]}`);
    for (const m of src.matchAll(/border-radius:\s*([^;]+);/g))
      if (!allowed.test(m[1].trim())) hits.push(`${f}: ${m[0]}`);
  }
  assert.deepEqual(hits, []);
});
