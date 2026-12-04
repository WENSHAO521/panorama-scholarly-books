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
];
