#!/usr/bin/env node
/**
 * Post-deploy check of the live (or preview) site.
 *   npm run verify:live -- [baseUrl] [expectedCommit]
 * - version.json reports the expected commit (when given)
 * - every baseline route answers 200 when requested directly (all 3 languages)
 * - the HTML's build assets exist (no stale HTML pointing at deleted chunks)
 * - a removed sample URL answers 404
 */
import { readFileSync } from "node:fs";

const base = (process.argv[2] || "https://books.panorama-sg.com").replace(/\/$/, "");
const expected = process.argv[3];
const routes = readFileSync("tests/baseline/routes.txt", "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
const problems = [];

const v = await fetch(`${base}/version.json`, { cache: "no-store" });
if (v.ok) {
  const info = await v.json();
  console.log(`live commit ${info.commit} built ${info.builtAt}`);
  if (expected && !info.commit.startsWith(expected)) problems.push(`version.json commit ${info.commit} ≠ expected ${expected}`);
} else {
  const msg = `version.json missing (${v.status})`;
  if (expected) problems.push(msg); else console.warn(msg);
}

const assets = new Set();
for (const r of routes) {
  const res = await fetch(base + r, { redirect: "manual" });
  if (res.status !== 200) { problems.push(`${r} → ${res.status}`); continue; }
  const html = await res.text();
  for (const m of html.matchAll(/\/_next\/static\/[^"'\s)]+\.(?:js|css)/g)) assets.add(m[0]);
}
for (const a of assets) {
  const res = await fetch(base + a, { method: "HEAD" });
  if (res.status !== 200) problems.push(`asset ${a} → ${res.status}`);
}
const gone = await fetch(`${base}/books/education-policy-digital-age/`, { redirect: "manual" });
if (gone.status !== 404) problems.push(`removed sample URL → ${gone.status} (expected 404)`);

if (problems.length) {
  console.error(`verify-live: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`verify-live: ${routes.length} routes and ${assets.size} assets OK on ${base}`);
