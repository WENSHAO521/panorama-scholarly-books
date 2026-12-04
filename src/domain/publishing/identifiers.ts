/** Identifier helpers. They check and normalise; they never "repair" data. */

/** Digits (and a trailing X for ISBN-10) only. */
export function normalizeIsbn(value: string): string {
  return value.replace(/[\s‐-―-]/g, "").toUpperCase();
}

export function isValidIsbn13(value: string): boolean {
  const d = normalizeIsbn(value);
  if (!/^97[89]\d{10}$/.test(d)) return false;
  const sum = d
    .slice(0, 12)
    .split("")
    .reduce((acc, ch, i) => acc + Number(ch) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === Number(d[12]);
}

export function isValidIsbn10(value: string): boolean {
  const d = normalizeIsbn(value);
  if (!/^\d{9}[\dX]$/.test(d)) return false;
  const sum = d
    .split("")
    .reduce((acc, ch, i) => acc + (ch === "X" ? 10 : Number(ch)) * (10 - i), 0);
  return sum % 11 === 0;
}

export function isValidIsbn(value: string): boolean {
  return isValidIsbn13(value) || isValidIsbn10(value);
}

/** Lower-cases and strips resolver prefixes: "https://doi.org/10.1/X" → "10.1/x". */
export function normalizeDoi(value: string): string {
  return value
    .trim()
    .replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "")
    .toLowerCase();
}

export function isValidDoi(value: string): boolean {
  return /^10\.\d{4,9}\/\S+$/.test(normalizeDoi(value));
}

/** ORCID iD in 0000-0000-0000-000X form with a valid ISO 7064 11,2 check digit. */
export function isValidOrcid(value: string): boolean {
  const m = value.trim().replace(/^https?:\/\/orcid\.org\//i, "");
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(m)) return false;
  const digits = m.replace(/-/g, "");
  let total = 0;
  for (const ch of digits.slice(0, 15)) total = (total + Number(ch)) * 2;
  const check = (12 - (total % 11)) % 11;
  return digits[15] === (check === 10 ? "X" : String(check));
}
