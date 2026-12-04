/**
 * FICTITIOUS publication-model fixtures covering the shapes the official
 * catalogue does not have yet (multi-volume sets, several editions, several
 * formats, open access, homonymous authors…). Never imported by src/.
 */
import type { PublicationSet, BookProduct } from "@/domain/publishing/types";

/** Builds a checksum-valid ISBN-13 from 12 digits (fixtures only). */
export function fixtureIsbn(first12: string): string {
  const sum = first12.split("").reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0);
  const d = first12 + ((10 - (sum % 10)) % 10);
  return `${d.slice(0, 3)}-${d.slice(3, 4)}-${d.slice(4, 8)}-${d.slice(8, 12)}-${d[12]}`;
}

const P = "Fixture Press";
const base = { recordType: "fixture" as const, visibility: "public" as const };
const prod = (p: Omit<BookProduct, "scope"> & { scope?: BookProduct["scope"] }): BookProduct => ({ scope: "single-volume", ...p });

export const fixtureSet: PublicationSet = {
  seriesIds: ["fx-series"],
  subjects: [
    { id: "fx-history", label: { en: "History" } },
    { id: "fx-policy", label: { en: "Policy" } },
  ],
  contributors: [
    { ...base, id: "fx-wang-wei-a", slug: "wang-wei", displayName: "王伟", romanizedName: "Wang Wei", aliases: ["Wei Wang"] },
    { ...base, id: "fx-wang-wei-b", slug: "wang-wei-2", displayName: "王伟", romanizedName: "Wang Wei" },
    { ...base, id: "fx-ada", slug: "ada-lee", displayName: "Ada Lee", orcid: "0000-0002-1825-0097" },
  ],
  works: [
    { ...base, id: "fx-single", slug: "fx-single", title: "单册已出版", abstract: { "zh-Hans": "示例。" }, bookType: "monograph",
      originalLanguage: "zh-Hans", subjectIds: ["fx-history"], seriesId: "fx-series",
      contributors: [{ contributorId: "fx-wang-wei-a", role: "author", order: 1 }] },
    { ...base, id: "fx-set", slug: "fx-set", title: "三卷本", abstract: {}, bookType: "edited-volume", originalLanguage: "zh-Hans",
      subjectIds: ["fx-policy"], contributors: [
        { contributorId: "fx-wang-wei-b", role: "editor", order: 1 },
        { contributorId: "fx-ada", role: "editor", order: 2 },
      ] },
    { ...base, id: "fx-editions", slug: "fx-editions", title: "Two Editions", abstract: { en: "Fixture." }, bookType: "textbook",
      originalLanguage: "en", subjectIds: ["fx-history"], contributors: [{ contributorId: "fx-ada", role: "author", order: 1 }] },
    { ...base, id: "fx-oa", slug: "fx-oa", title: "Open Fixture", abstract: { en: "Fixture." }, bookType: "research-report",
      originalLanguage: "en", subjectIds: ["fx-policy"], contributors: [{ contributorId: "fx-ada", role: "author", order: 1 }] },
    { ...base, id: "fx-forthcoming", slug: "fx-forthcoming", title: "Forthcoming Fixture", abstract: {}, bookType: "monograph",
      originalLanguage: "en", subjectIds: [], contributors: [{ contributorId: "fx-wang-wei-a", role: "author", order: 1, creditedAs: "Wei Wang" }] },
  ],
  editions: [
    { id: "fx-single-ed1", workId: "fx-single", publicationYear: 2024, publicationStatus: "published", publisher: P, language: "zh-Hans", citationEligible: true },
    { id: "fx-set-ed1", workId: "fx-set", publicationYear: 2025, publicationStatus: "published", publisher: P, language: "zh-Hans", citationEligible: true },
    { id: "fx-editions-ed1", workId: "fx-editions", editionNumber: 1, publicationYear: 2019, publicationStatus: "published", publisher: P, language: "en", citationEligible: true },
    { id: "fx-editions-ed2", workId: "fx-editions", editionNumber: 2, publicationYear: 2025, publicationStatus: "published", publisher: P, language: "en", citationEligible: true },
    { id: "fx-oa-ed1", workId: "fx-oa", publicationYear: 2025, publicationStatus: "published", publisher: P, language: "en", citationEligible: true },
    { id: "fx-forthcoming-ed1", workId: "fx-forthcoming", expectedPublicationYear: 2027, publicationStatus: "forthcoming", publisher: P, language: "en", citationEligible: false },
  ],
  volumes: [
    { id: "fx-single-v", editionId: "fx-single-ed1", slug: "fx-single", pages: 200,
      tableOfContents: [{ id: "t1", type: "preface", title: "序言", pageLabel: "i" },
        { id: "t2", type: "part", title: "第一编", children: [{ id: "t3", type: "chapter", title: "第一章", pageLabel: "1" }] }] },
    { id: "fx-set-v1", editionId: "fx-set-ed1", slug: "fx-set-vol1", volumeNumber: 1, pages: 300 },
    { id: "fx-set-v2", editionId: "fx-set-ed1", slug: "fx-set-vol2", volumeNumber: 2, pages: 320 },
    { id: "fx-set-v3", editionId: "fx-set-ed1", slug: "fx-set-vol3", volumeNumber: 3, pages: 280 },
    { id: "fx-editions-ed1-v", editionId: "fx-editions-ed1", slug: "fx-editions-1st" },
    { id: "fx-editions-ed2-v", editionId: "fx-editions-ed2", slug: "fx-editions" },
    { id: "fx-oa-v", editionId: "fx-oa-ed1", slug: "fx-oa" },
    { id: "fx-forthcoming-v", editionId: "fx-forthcoming-ed1", slug: "fx-forthcoming" },
  ],
  products: [
    prod({ id: "fx-single-hb", editionId: "fx-single-ed1", volumeId: "fx-single-v", format: "hardcover", isbn: fixtureIsbn("979800000001"), availability: "available", accessModel: "commercial", license: "All Rights Reserved" }),
    prod({ id: "fx-single-pb", editionId: "fx-single-ed1", volumeId: "fx-single-v", format: "paperback", isbn: fixtureIsbn("979800000002"), availability: "available", accessModel: "commercial", license: "All Rights Reserved" }),
    prod({ id: "fx-single-pdf", editionId: "fx-single-ed1", volumeId: "fx-single-v", format: "pdf", isbn: fixtureIsbn("979800000003"), availability: "available", accessModel: "commercial", license: "All Rights Reserved" }),
    { id: "fx-set-all", editionId: "fx-set-ed1", scope: "complete-set", format: "paperback", isbn: fixtureIsbn("979800000010"), availability: "available", accessModel: "commercial", license: "All Rights Reserved" },
    prod({ id: "fx-set-v1-pb", editionId: "fx-set-ed1", volumeId: "fx-set-v1", format: "paperback", isbn: fixtureIsbn("979800000011"), availability: "available", accessModel: "commercial" }),
    prod({ id: "fx-set-v2-pb", editionId: "fx-set-ed1", volumeId: "fx-set-v2", format: "paperback", isbn: fixtureIsbn("979800000012"), availability: "out-of-stock", accessModel: "commercial" }),
    prod({ id: "fx-set-v3-pb", editionId: "fx-set-ed1", volumeId: "fx-set-v3", format: "paperback", isbn: fixtureIsbn("979800000013"), availability: "available", accessModel: "commercial" }),
    prod({ id: "fx-editions-ed1-pb", editionId: "fx-editions-ed1", volumeId: "fx-editions-ed1-v", format: "paperback", isbn: fixtureIsbn("979800000020"), availability: "discontinued", accessModel: "commercial" }),
    prod({ id: "fx-editions-ed2-pb", editionId: "fx-editions-ed2", volumeId: "fx-editions-ed2-v", format: "paperback", isbn: fixtureIsbn("979800000021"), availability: "available", accessModel: "commercial" }),
    prod({ id: "fx-oa-pdf", editionId: "fx-oa-ed1", volumeId: "fx-oa-v", format: "pdf", isbn: fixtureIsbn("979800000030"), availability: "available", accessModel: "open-access", license: "CC BY-NC-ND 4.0", download: { url: "/downloads/fx-oa.pdf", publicAccess: true } }),
    prod({ id: "fx-forthcoming-pb", editionId: "fx-forthcoming-ed1", volumeId: "fx-forthcoming-v", format: "paperback", availability: "not-released", accessModel: "inquiry-only" }),
  ],
};
