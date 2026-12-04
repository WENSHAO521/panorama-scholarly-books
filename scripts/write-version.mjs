#!/usr/bin/env node
// Writes out/version.json after a build so the live site can be checked
// against the commit that was meant to be deployed (npm run verify:live).
import { execSync } from "node:child_process";
import { writeFileSync, existsSync } from "node:fs";

if (!existsSync("out")) process.exit(0);
let commit = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || "";
if (!commit) {
  try { commit = execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { commit = "unknown"; }
}
const info = {
  commit,
  branch: process.env.CF_PAGES_BRANCH || process.env.GITHUB_REF_NAME || undefined,
  builtAt: new Date().toISOString(),
};
writeFileSync("out/version.json", JSON.stringify(info, null, 2) + "\n");
console.log(`version.json: ${commit}`);
