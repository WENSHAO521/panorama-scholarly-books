// Zero-dependency test bootstrap for `node --test`.
// Node strips TypeScript types natively; this hook adds what the Next.js
// bundler normally provides: the "@/..." alias and extensionless imports.
import { register } from "node:module";

register("./resolve-hook.mjs", import.meta.url);
