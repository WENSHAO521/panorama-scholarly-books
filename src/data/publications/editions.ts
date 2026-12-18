import type { BookEdition } from "@/domain/publishing/types";

const PUBLISHER = "Panorama Scholarly Group Limited";

export const editions: BookEdition[] = [
  {
    id: "chan-buddhism-sinicization-essays-ed1",
    workId: "chan-buddhism-sinicization-essays",
    publicationYear: 2026,
    publicationStatus: "published",
    publisher: PUBLISHER,
    placeOfPublication: "Hong Kong",
    language: "zh-Hans",
    citationEligible: true,
    // Publisher's decision (2026-12-05): indexed from this site only; not
    // submitted to Google Books. Distribution stays not-for-sale (products.ts).
    indexing: { siteScholarly: true, googleBooks: false },
  },
  {
    id: "china-development-strategy-policy-practice-ed1",
    workId: "china-development-strategy-policy-practice",
    // Tentative year announced for the forthcoming edition.
    expectedPublicationYear: 2027,
    publicationStatus: "forthcoming",
    publisher: PUBLISHER,
    placeOfPublication: "Hong Kong",
    language: "zh-Hans",
    citationEligible: true,
  },
  {
    id: "weight-of-institutions-ed1",
    workId: "weight-of-institutions",
    expectedPublicationYear: 2027,
    publicationStatus: "forthcoming",
    publisher: PUBLISHER,
    placeOfPublication: "Hong Kong",
    language: "en",
    citationEligible: true,
  },
  {
    id: "century-of-reform-modern-china-ed1",
    workId: "century-of-reform-modern-china",
    expectedPublicationYear: 2027,
    publicationStatus: "forthcoming",
    publisher: PUBLISHER,
    placeOfPublication: "Hong Kong",
    language: "zh-Hant",
    citationEligible: true,
  },
  {
    id: "study-of-chinese-bureaucratic-politics-ed1",
    workId: "study-of-chinese-bureaucratic-politics",
    editionNumber: 1,
    editionLabel: { "zh-Hant": "第1版", "zh-Hans": "第1版", en: "First edition" },
    // Announced for January 2027.
    expectedPublicationYear: 2027,
    expectedPublicationDate: "2027-01",
    publicationStatus: "forthcoming",
    publisher: PUBLISHER,
    placeOfPublication: "Hong Kong",
    language: "zh-Hant",
    citationEligible: true,
  },
];
