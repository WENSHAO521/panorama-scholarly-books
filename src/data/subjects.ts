import type { Subject } from "@/domain/publishing/types";

/** Subject vocabulary. Ids are stable; `label.en` is the legacy key used by
    i18nLabels.subjectLabel for the Chinese labels. */
export const subjects: Subject[] = [
  { id: "chan-buddhism", label: { en: "Chan Buddhism" } },
  { id: "buddhist-studies", label: { en: "Buddhist Studies" } },
  { id: "sinicization-of-buddhism", label: { en: "Sinicization of Buddhism" } },
  { id: "development-studies", label: { en: "Development Studies" } },
  { id: "public-policy", label: { en: "Public Policy" } },
  { id: "institutional-reform", label: { en: "Institutional Reform" } },
  { id: "higher-education", label: { en: "Higher Education" } },
  { id: "organizational-communication", label: { en: "Organizational Communication" } },
  { id: "public-administration", label: { en: "Public Administration" } },
  { id: "political-science", label: { en: "Political Science" } },
  { id: "political-economy", label: { en: "Political Economy" } },
  { id: "chinese-institutional-history", label: { en: "Chinese Institutional History" } },
];
