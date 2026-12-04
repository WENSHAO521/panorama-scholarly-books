/**
 * Local catalogue search: one engine for the header dialog and the
 * catalogue page. The catalogue is small and static, so documents are built
 * in memory; no search server or remote index.
 *
 * Ranking (highest first):
 *   1 ISBN / DOI exact            1000 (alone; no term matching needed)
 *   2 official title exact         500
 *   3 contributor name exact       400
 *   4 title partial                200 per term
 *   5 alias / romanized name /
 *     title translation            150 per term
 *   6 subtitle, series, subject     80 per term
 *   7 keywords, abstract            20 per term
 * Every query term must match somewhere (AND).
 */
import type { PublicationSet } from "@/domain/publishing/types";
import { getEditions, getVolumes, getVolumeProducts, getSetProducts, getContributor } from "@/domain/publishing/selectors";
import { looksLikeIdentifier, nameVariants, normalizeIdentifier, normalizeText, queryTerms } from "./normalize";

export interface SearchDocument {
  /** Page slug this document stands for (/books/{slug}/). */
  slug: string;
  workId: string;
  editionIds: string[];
  volumeIds: string[];
  titles: string[];
  titleTranslations: string[];
  subtitles: string[];
  contributorNames: string[];
  contributorAliases: string[];
  subjects: string[];
  seriesNames: string[];
  identifiers: string[];
  keywords: string[];
  abstracts: string[];
}

export interface SearchContext {
  /** Display labels of subjects in every language, by subject id. */
  subjectLabels?: (subjectId: string) => string[];
  /** Series titles in every language, by series id. */
  seriesTitles?: (seriesId: string) => string[];
}

const uniq = (xs: (string | undefined)[]) => Array.from(new Set(xs.filter((x): x is string => !!x && x.trim() !== "")));
const norm = (xs: (string | undefined)[]) => uniq(uniq(xs).map(normalizeText));

/** One document per book page (every volume of every edition). */
export function buildSearchDocuments(set: PublicationSet, ctx: SearchContext = {}): SearchDocument[] {
  const docs: SearchDocument[] = [];
  for (const work of set.works) {
    const editions = getEditions(set, work.id);
    const names: string[] = [];
    const aliases: string[] = [];
    for (const c of work.contributors) {
      const person = getContributor(set, c.contributorId);
      names.push(...[c.creditedAs, person?.displayName, ...Object.values(person?.localizedNames ?? {})].filter((x): x is string => !!x));
      aliases.push(...[person?.romanizedName, ...(person?.aliases ?? [])].filter((x): x is string => !!x));
    }
    const subjects = work.subjectIds.flatMap((id) => [
      ...(set.subjects.find((s) => s.id === id) ? Object.values(set.subjects.find((s) => s.id === id)!.label) : []),
      ...(ctx.subjectLabels?.(id) ?? []),
    ]);
    const series = work.seriesId ? ctx.seriesTitles?.(work.seriesId) ?? [] : [];

    for (const edition of editions) {
      const setIds = getSetProducts(set, edition.id).flatMap((p) => [p.isbn, p.doi]);
      for (const volume of getVolumes(set, edition.id)) {
        const products = getVolumeProducts(set, volume.id);
        docs.push({
          slug: volume.slug,
          workId: work.id,
          editionIds: [edition.id],
          volumeIds: [volume.id],
          titles: norm([volume.title, work.title]),
          titleTranslations: norm([...Object.values(volume.titleTranslations ?? {}), ...Object.values(work.titleTranslations ?? {})]),
          subtitles: norm([work.subtitle]),
          contributorNames: uniq(names.flatMap(nameVariants)),
          contributorAliases: uniq(aliases.flatMap(nameVariants)),
          subjects: norm(subjects),
          seriesNames: norm(series),
          identifiers: uniq([...products.flatMap((p) => [p.isbn, p.doi]), ...setIds, edition.doi].filter((x): x is string => !!x).map(normalizeIdentifier)),
          keywords: [],
          abstracts: norm([...Object.values(volume.abstract ?? {}), ...Object.values(work.abstract)]),
        });
      }
    }
  }
  return docs;
}

export interface SearchHit {
  slug: string;
  score: number;
}

const has = (fields: string[], term: string) => fields.some((f) => f.includes(term));

/** Scores one document; 0 means "no match". */
export function scoreDocument(doc: SearchDocument, query: string): number {
  const q = normalizeText(query);
  if (!q) return 0;
  let score = 0;

  // An exact ISBN/DOI match stands on its own: a DOI split into free-text
  // terms ("10", "1234", "abc") must not be required to match elsewhere.
  if (looksLikeIdentifier(query) && doc.identifiers.includes(normalizeIdentifier(query))) return 1000;
  if (doc.titles.includes(q)) score += 500;
  if (doc.contributorNames.includes(q) || doc.contributorAliases.includes(q)) score += 400;

  const idQuery = normalizeIdentifier(query).replace(/[^0-9X]/g, "");
  for (const term of queryTerms(query)) {
    const idTerm = normalizeIdentifier(term);
    const w = has(doc.titles, term)
      ? 200
      : has(doc.contributorNames, term)
        ? 200
        : has(doc.titleTranslations, term) || has(doc.contributorAliases, term)
          ? 150
          : /^[\dx]{4,}$/i.test(idTerm) && doc.identifiers.some((i) => i.includes(idTerm))
            ? 100
            : has(doc.subtitles, term) || has(doc.seriesNames, term) || has(doc.subjects, term)
              ? 80
              : has(doc.keywords, term) || has(doc.abstracts, term)
                ? 20
                : 0;
    if (w === 0) {
      // A hyphenated ISBN splits into several terms; accept it if the whole
      // compacted query is inside an identifier.
      if (idQuery.length >= 4 && doc.identifiers.some((i) => i.includes(idQuery))) return score + 100;
      return 0;
    }
    score += w;
  }
  return score;
}

/** Matching page slugs, best first; ties keep the input order (stable). */
export function search(docs: SearchDocument[], query: string): SearchHit[] {
  if (!normalizeText(query) && !normalizeIdentifier(query)) return [];
  return docs
    .map((d, i) => ({ slug: d.slug, score: scoreDocument(d, query), i }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ slug, score }) => ({ slug, score }));
}
