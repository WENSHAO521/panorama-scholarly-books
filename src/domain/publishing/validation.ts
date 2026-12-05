/**
 * Integrity checks for a PublicationSet. Produces diagnostics only; it
 * never edits records. Errors block CI (scripts/validate-publications.ts).
 */
import type { PublicationSet } from "./types";
import { isValidDoi, isValidIsbn, isValidOrcid, normalizeIsbn } from "./identifiers";
import { getVolumes } from "./selectors";

export interface Diagnostic {
  level: "error" | "warning";
  code: string;
  /** The record the problem is on, e.g. "product:foo-pb". */
  ref: string;
  message: string;
}

export interface ValidateOptions {
  /** True for the official dataset: every record must be real and public,
      because the whole set is shipped in public JavaScript. */
  production?: boolean;
}

export function validatePublicationSet(set: PublicationSet, opts: ValidateOptions = {}): Diagnostic[] {
  const out: Diagnostic[] = [];
  const err = (code: string, ref: string, message: string) => out.push({ level: "error", code, ref, message });
  const warn = (code: string, ref: string, message: string) => out.push({ level: "warning", code, ref, message });

  const dupes = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) err("duplicate-id", `${kind}:${id}`, `Duplicate ${kind} id "${id}".`);
      seen.add(id);
    }
  };
  dupes("work", set.works.map((w) => w.id));
  dupes("edition", set.editions.map((e) => e.id));
  dupes("volume", set.volumes.map((v) => v.id));
  dupes("product", set.products.map((p) => p.id));
  dupes("contributor", set.contributors.map((c) => c.id));
  dupes("subject", set.subjects.map((s) => s.id));

  const works = new Map(set.works.map((w) => [w.id, w]));
  const editions = new Map(set.editions.map((e) => [e.id, e]));
  const volumes = new Map(set.volumes.map((v) => [v.id, v]));
  const contributors = new Map(set.contributors.map((c) => [c.id, c]));
  const subjects = new Set(set.subjects.map((s) => s.id));
  const seriesIds = new Set(set.seriesIds);

  // Page slugs: works and volumes share /books/{slug}/. Each slug names one
  // page. The only allowed overlap is a single-volume edition's volume
  // reusing its own work's slug (the work and its only volume are one page).
  const slugOwner = new Map<string, string>();
  const claim = (slug: string, ref: string) => {
    const prev = slugOwner.get(slug);
    if (prev) err("duplicate-slug", ref, `Slug "${slug}" is already used by ${prev}.`);
    else slugOwner.set(slug, ref);
  };
  for (const w of set.works) claim(w.slug, `work:${w.id}`);
  const aliased = new Set<string>();
  for (const v of set.volumes) {
    const workId = editions.get(v.editionId)?.workId;
    const work = workId ? works.get(workId) : undefined;
    const onlyVolume = set.volumes.filter((x) => x.editionId === v.editionId).length === 1;
    if (work && v.slug === work.slug && onlyVolume && !aliased.has(work.id)) {
      aliased.add(work.id);
      continue;
    }
    claim(v.slug, `volume:${v.id}`);
  }
  const contributorSlugs = new Set<string>();
  for (const c of set.contributors) {
    if (contributorSlugs.has(c.slug)) err("duplicate-slug", `contributor:${c.id}`, `Author slug "${c.slug}" is used twice.`);
    contributorSlugs.add(c.slug);
  }

  for (const w of set.works) {
    const ref = `work:${w.id}`;
    if (opts.production && w.recordType !== "production") err("fixture-in-production", ref, "Fixture record in the official dataset.");
    if (opts.production && w.visibility !== "public")
      err("non-public-in-bundle", ref, `Visibility "${w.visibility}" records must not be committed: the dataset ships in public JS.`);
    if (w.seriesId && !seriesIds.has(w.seriesId)) err("unknown-series", ref, `Unknown series "${w.seriesId}".`);
    for (const s of w.subjectIds) if (!subjects.has(s)) err("unknown-subject", ref, `Unknown subject "${s}".`);
    const orders = new Set<number>();
    for (const c of w.contributors) {
      if (!contributors.has(c.contributorId)) err("unknown-contributor", ref, `Unknown contributor "${c.contributorId}".`);
      if (orders.has(c.order)) err("duplicate-credit-order", ref, `Credit order ${c.order} is used twice.`);
      orders.add(c.order);
    }
    if (!set.editions.some((e) => e.workId === w.id)) err("work-without-edition", ref, "Work has no edition.");
  }

  for (const e of set.editions) {
    const ref = `edition:${e.id}`;
    if (!works.has(e.workId)) err("unknown-work", ref, `Unknown work "${e.workId}".`);
    if (e.publicationStatus === "published" && e.publicationYear === undefined)
      err("published-without-year", ref, "Published edition has no publicationYear.");
    if (e.publicationStatus === "forthcoming" && e.publicationYear !== undefined)
      err("forthcoming-with-year", ref, "Forthcoming edition must use expectedPublicationYear, not publicationYear.");
    if (e.doi && !isValidDoi(e.doi)) err("invalid-doi", ref, `DOI "${e.doi}" is not well formed.`);

    const vols = getVolumes(set, e.id);
    if (vols.length === 0) err("edition-without-volume", ref, "Edition has no volume.");
    if (vols.length > 1) {
      const nums = new Set<number>();
      for (const v of vols) {
        if (v.volumeNumber === undefined) err("missing-volume-number", `volume:${v.id}`, "Volume of a multi-volume edition has no volumeNumber.");
        else if (nums.has(v.volumeNumber)) err("duplicate-volume-number", `volume:${v.id}`, `Volume number ${v.volumeNumber} is used twice.`);
        else nums.add(v.volumeNumber);
      }
    }
  }

  for (const v of set.volumes) {
    const ref = `volume:${v.id}`;
    if (!editions.has(v.editionId)) err("unknown-edition", ref, `Unknown edition "${v.editionId}".`);
    if (v.coverImage && !v.coverSize) warn("cover-without-size", ref, "coverImage has no coverSize; layout space cannot be reserved.");
    if (!set.products.some((p) => p.volumeId === v.id)) warn("volume-without-product", ref, "Volume has no product (format).");
  }

  const isbnOwner = new Map<string, string>();
  for (const p of set.products) {
    const ref = `product:${p.id}`;
    const ed = editions.get(p.editionId);
    if (!ed) err("unknown-edition", ref, `Unknown edition "${p.editionId}".`);
    if (p.scope === "single-volume") {
      const vol = p.volumeId ? volumes.get(p.volumeId) : undefined;
      if (!p.volumeId) err("missing-volume", ref, "single-volume product has no volumeId.");
      else if (!vol) err("unknown-volume", ref, `Unknown volume "${p.volumeId}".`);
      else if (vol.editionId !== p.editionId) err("volume-edition-mismatch", ref, "Product volume belongs to a different edition.");
    } else if (p.volumeId) {
      err("set-with-volume", ref, "complete-set product must not name a volume.");
    }
    if (p.isbn !== undefined) {
      if (!isValidIsbn(p.isbn)) err("invalid-isbn", ref, `ISBN "${p.isbn}" fails its check digit or format. Not corrected automatically.`);
      const key = normalizeIsbn(p.isbn);
      const prev = isbnOwner.get(key);
      if (prev) err("duplicate-isbn", ref, `ISBN "${p.isbn}" is also assigned to "${prev}".`);
      isbnOwner.set(key, p.id);
    }
    if (p.doi && !isValidDoi(p.doi)) err("invalid-doi", ref, `DOI "${p.doi}" is not well formed.`);
    if (p.accessModel === "open-access" && p.license === "All Rights Reserved")
      err("open-access-licence", ref, "Open-access product carries an all-rights-reserved licence.");
    if (p.download?.publicAccess && p.accessModel !== "open-access")
      err("public-download-not-open", ref, "Public download on a product that is not open access.");
    if (ed?.publicationStatus === "forthcoming" && (p.availability === "available" || p.download))
      err("forthcoming-available", ref, "Forthcoming edition has an available product or download.");
    if (p.availability === "not-for-sale" && (p.price || p.externalPurchaseUrl))
      err("not-for-sale-priced", ref, "Not-for-sale product has a price or purchase link.");
  }

  for (const c of set.contributors) {
    const ref = `contributor:${c.id}`;
    if (c.orcid && !isValidOrcid(c.orcid)) err("invalid-orcid", ref, `ORCID "${c.orcid}" is not valid.`);
    if (opts.production && c.recordType !== "production") err("fixture-in-production", ref, "Fixture contributor in the official dataset.");
    if (opts.production && c.visibility !== "public")
      err("non-public-in-bundle", ref, `Visibility "${c.visibility}" contributors must not be committed.`);
  }

  // ── Scholarly indexing ────────────────────────────────────────────────
  const hasText = (t: Record<string, string | undefined> | undefined) => !!t && Object.values(t).some((x) => !!x?.trim());
  for (const w of set.works) {
    if (w.abstractKind === "scholarly" && !hasText(w.abstract))
      err("scholarly-abstract-empty", `work:${w.id}`, "Marked as a scholarly abstract but the abstract is empty.");
  }
  for (const v of set.volumes) {
    if (v.abstractKind === "scholarly" && !hasText(v.abstract))
      err("scholarly-abstract-empty", `volume:${v.id}`, "Marked as a scholarly abstract but the abstract is empty.");
  }
  for (const e of set.editions) {
    const ref = `edition:${e.id}`;
    const ix = e.indexing;
    if (ix?.googleBooksUrl) {
      let ok = false;
      try {
        ok = new URL(ix.googleBooksUrl).protocol === "https:";
      } catch {
        ok = false;
      }
      if (!ok) err("bad-google-books-url", ref, `Google Books URL "${ix.googleBooksUrl}" is not an https URL.`);
      if (!ix.googleBooks) err("google-books-url-without-switch", ref, "Google Books URL is set but googleBooks is not true.");
    }
    const work = works.get(e.workId);
    if (!work || e.publicationStatus !== "published" || !e.citationEligible || ix?.siteScholarly === false) continue;
    // A published, citable edition that will be indexed needs what Google
    // Scholar requires at minimum: a creator and a publication date.
    if (!work.contributors.some((c) => c.role === "author" || c.role === "editor"))
      err("indexed-without-creator", ref, "Published and indexed, but the work credits no author or editor.");
    if (!e.publicationYear && !e.publicationDate)
      err("indexed-without-date", ref, "Published and indexed, but no publication year or date is recorded.");
    if (e.publicationDate && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(e.publicationDate))
      err("bad-publication-date", ref, `publicationDate "${e.publicationDate}" is not YYYY, YYYY-MM or YYYY-MM-DD.`);
    const vols = getVolumes(set, e.id);
    const kinds = [work.abstractKind, ...vols.map((v) => (v.abstract ? v.abstractKind : work.abstractKind))];
    if (!kinds.includes("scholarly"))
      warn("indexed-without-abstract", ref, "Indexed with bibliographic data only: no text is marked as a formal scholarly abstract.");
  }

  return out;
}
