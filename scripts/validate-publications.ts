/**
 * Publication data gate: checks the official dataset for broken links,
 * duplicate ids or ISBNs, bad check digits, status/access conflicts and
 * non-public records. Reports only; never edits data.
 *
 *   npm run validate:publications
 */
import { publications } from "@/data/publications";
import { validatePublicationSet } from "@/domain/publishing/validation";

const diagnostics = validatePublicationSet(publications, { production: true });
const errors = diagnostics.filter((d) => d.level === "error");
for (const d of diagnostics) console[d.level === "error" ? "error" : "warn"](`${d.level.toUpperCase()} ${d.code} ${d.ref}: ${d.message}`);
const s = publications;
console.log(
  `validate-publications: ${s.works.length} works, ${s.editions.length} editions, ${s.volumes.length} volumes, ` +
    `${s.products.length} products, ${s.contributors.length} contributors — ${errors.length} error(s), ${diagnostics.length - errors.length} warning(s).`,
);
process.exit(errors.length ? 1 : 0);
