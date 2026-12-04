#!/usr/bin/env node
// Checks a finished static export (out/) still serves every permanent URL
// recorded at the PSG Books 2.0 baseline. Routes may be added; none may
// disappear. Run after `npm run build`.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");
const baseline = readFileSync(path.resolve("tests/baseline/routes.txt"), "utf8")
  .split("\n").map((l) => l.trim()).filter(Boolean);

if (!existsSync(out)) {
  console.error(`validate-routes: ${out} not found. Run \`npm run build\` first.`);
  process.exit(2);
}

const missing = baseline.filter((route) => !existsSync(path.join(out, route, "index.html")));
if (missing.length) {
  console.error(`validate-routes: ${missing.length} baseline route(s) missing from the export:`);
  for (const r of missing) console.error(`  ${r}`);
  process.exit(1);
}
console.log(`validate-routes: all ${baseline.length} baseline routes present.`);
