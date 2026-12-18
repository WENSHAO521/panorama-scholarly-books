import type { Book } from "@/data/books";
import { nameRomanizations } from "@/data/books";

const PUBLISHER = "Panorama Scholarly Group Limited";

function isLatin(name: string) {
  return /^[\p{Script=Latin}\s.'’-]+$/u.test(name);
}

function apaName(name: string): string {
  if (!isLatin(name)) return name;
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const surname = parts.pop()!;
  const initials = parts.map((p) => `${p[0].toUpperCase()}.`).join(" ");
  return `${surname}, ${initials}`;
}

function joinApa(names: string[]): string {
  const formatted = names.map(apaName);
  if (formatted.length <= 1) return formatted.join("");
  if (formatted.length === 2) return `${formatted[0]}, & ${formatted[1]}`;
  return `${formatted.slice(0, -1).join(", ")}, & ${formatted[formatted.length - 1]}`;
}

function fullTitle(book: Book) {
  return book.subtitle ? `${book.title}: ${book.subtitle}` : book.title;
}

/** A forthcoming title is cited as forthcoming, never with its tentative year. */
function isForthcoming(book: Book) {
  return book.status === "Forthcoming";
}

export function apaCitation(book: Book): string {
  const names = book.isEdited ? book.editors : book.authors;
  const who = joinApa(names) + (book.isEdited ? (names.length === 1 ? " (Ed.)." : " (Eds.).") : "");
  const sep = who.endsWith(".") ? " " : ". ";
  const doi = book.doi ? ` https://doi.org/${book.doi}` : "";
  const date = isForthcoming(book) ? "in press" : book.publicationYear ? String(book.publicationYear) : "n.d.";
  return `${who}${sep}(${date}). ${fullTitle(book)}. ${PUBLISHER}.${doi}`;
}

// PSG Format — the house citation style (Chicago author-date structure
// with APA-style digital elements).
function invertAuthorName(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length < 2) return name;
  const surname = parts.pop();
  return `${surname}, ${parts.join(" ")}`;
}

function formatPSGAuthorList(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return invertAuthorName(names[0]);
  const [first, ...rest] = names;
  const inverted = invertAuthorName(first);
  if (rest.length === 1) return `${inverted}, and ${rest[0]}`;
  return `${inverted}, ${rest.slice(0, -1).join(", ")}, and ${rest[rest.length - 1]}`;
}

export function psgCitation(book: Book): string {
  const names = book.isEdited ? book.editors : book.authors;
  const list = formatPSGAuthorList(names) + (book.isEdited ? (names.length === 1 ? ", ed." : ", eds.") : "");
  const date = isForthcoming(book) ? "Forthcoming" : book.publicationYear ? String(book.publicationYear) : "n.d.";
  return `${list.replace(/\.$/, "")}. ${date}. ${fullTitle(book)}. ${book.placeOfPublication}: ${PUBLISHER}.${book.doi ? ` https://doi.org/${book.doi}` : ""}`;
}

export function bibtexCitation(book: Book): string {
  const names = book.isEdited ? book.editors : book.authors;
  const firstName = names[0] ?? "anon";
  const keyName = (nameRomanizations[firstName] ?? firstName).split(/\s+/).pop()!.toLowerCase().replace(/[^a-z]/g, "") || "psb";
  // Name + year alone collides for an author's several titles (and the
  // volumes of a set), so add the slug's first significant word and volume.
  const slugWords = book.slug.split("-");
  const titleWord = slugWords.find((w) => !/^(the|a|an|of|and|in|on|for|cn)$/.test(w)) ?? "";
  const volume = slugWords.find((w) => /^vol\d+$/.test(w)) ?? "";
  const key = `${keyName}${isForthcoming(book) ? "forthcoming" : book.publicationYear ?? "nd"}${titleWord}${volume}`;
  const lines = [
    `  ${book.isEdited ? "editor" : "author"} = {${names.join(" and ")}}`,
    `  title = {${book.title}${book.subtitle ? `: ${book.subtitle}` : ""}}`,
    `  publisher = {${PUBLISHER}}`,
    `  address = {${book.placeOfPublication}}`,
    ...(isForthcoming(book) ? [`  year = {forthcoming}`] : book.publicationYear ? [`  year = {${book.publicationYear}}`] : []),
    ...(/^\d/.test(book.isbn) ? [`  isbn = {${book.isbn}}`] : []),
    ...(book.doi ? [`  doi = {${book.doi}}`] : []),
  ];
  return `@book{${key},\n${lines.join(",\n")}\n}`;
}

/** RIS (imports into EndNote, Zotero, Mendeley, RefWorks). */
export function risCitation(book: Book): string {
  const lines = [
    "TY  - BOOK",
    ...(book.isEdited ? book.editors.map((n) => `A2  - ${n}`) : book.authors.map((n) => `AU  - ${n}`)),
    ...(book.isEdited ? [] : (book.otherCredits ?? []).map((c) => `A2  - ${c.name}`)),
    `TI  - ${book.title}`,
    ...(book.subtitle ? [`T2  - ${book.subtitle}`] : []),
    `PB  - ${PUBLISHER}`,
    `CY  - ${book.placeOfPublication}`,
    ...(isForthcoming(book) ? ["N1  - Forthcoming"] : book.publicationYear ? [`PY  - ${book.publicationYear}`] : []),
    ...(/^\d/.test(book.isbn) ? [`SN  - ${book.isbn}`] : []),
    ...(book.doi ? [`DO  - ${book.doi}`] : []),
    `LA  - ${book.language === "Chinese (Traditional)" ? "zh-Hant" : book.language === "Chinese (Simplified)" ? "zh-Hans" : book.language === "German" ? "de" : "en"}`,
    "ER  - ",
  ];
  return lines.join("\n");
}
