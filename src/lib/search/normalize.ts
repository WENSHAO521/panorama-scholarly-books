/**
 * Search normalisation. Applied to the search index and to queries only;
 * official titles and names are never rewritten for display.
 */
import { SIMPLIFIED, TRADITIONAL } from "./tsCharacters";

let foldMap: Map<string, string> | undefined;
function fold(): Map<string, string> {
  if (!foldMap) {
    const t = Array.from(TRADITIONAL);
    const s = Array.from(SIMPLIFIED);
    foldMap = new Map(t.map((ch, i) => [ch, s[i]]));
  }
  return foldMap;
}

/** Folds Traditional Chinese characters to Simplified, character by character. */
export function toSimplified(text: string): string {
  const m = fold();
  let out = "";
  for (const ch of text) out += m.get(ch) ?? ch;
  return out;
}

/**
 * Unicode NFKC (full-width → half-width, compatibility forms), case folding,
 * diacritics removed, Traditional → Simplified, punctuation → space.
 */
export function normalizeText(text: string): string {
  const nfkc = text.normalize("NFKC").toLowerCase();
  const noMarks = nfkc.normalize("NFKD").replace(/\p{M}+/gu, "").normalize("NFC");
  return toSimplified(noMarks)
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Query terms: whitespace-separated after normalisation. */
export function queryTerms(query: string): string[] {
  return normalizeText(query).split(" ").filter(Boolean);
}

/** ISBN digits (and X), or a lower-cased DOI without resolver prefix. */
export function normalizeIdentifier(value: string): string {
  const v = value.normalize("NFKC").trim();
  const doi = v.replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "");
  if (/^10\.\d{4,9}\//.test(doi)) return doi.toLowerCase();
  return v.replace(/[\s‐-―-]/g, "").toUpperCase();
}

/** True when the query, as typed, looks like an ISBN or DOI. */
export function looksLikeIdentifier(query: string): boolean {
  const id = normalizeIdentifier(query);
  return /^\d{9}[\dX]$|^\d{13}$/.test(id) || /^10\.\d{4,9}\//.test(id);
}

/** Every order of a Latin-script personal name: "Chengwen Song" → also "song chengwen". */
export function nameVariants(name: string): string[] {
  const n = normalizeText(name);
  const parts = n.split(" ");
  if (parts.length === 2 && /^[a-z]/.test(n)) return [n, `${parts[1]} ${parts[0]}`];
  return [n];
}
