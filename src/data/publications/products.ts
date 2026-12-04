import type { BookProduct } from "@/domain/publishing/types";

/**
 * Products are the things that carry ISBNs. Leave `isbn` unset until the
 * agency has assigned one; never enter a placeholder.
 */
export const products: BookProduct[] = [
  {
    id: "chan-buddhism-sinicization-essays-ed1-pb",
    editionId: "chan-buddhism-sinicization-essays-ed1",
    volumeId: "chan-buddhism-sinicization-essays-ed1-v",
    scope: "single-volume",
    format: "paperback",
    isbn: "978-988-72442-0-2",
    availability: "not-for-sale",
    accessModel: "restricted",
    license: "Restricted — Not for Sale",
  },
  {
    id: "chan-buddhism-sinicization-essays-ed1-pdf",
    editionId: "chan-buddhism-sinicization-essays-ed1",
    volumeId: "chan-buddhism-sinicization-essays-ed1-v",
    scope: "single-volume",
    format: "pdf",
    isbn: "978-988-72442-1-9",
    availability: "not-for-sale",
    accessModel: "restricted",
    license: "Restricted — Not for Sale",
  },
  {
    id: "china-development-strategy-policy-practice-ed1-v1-pb",
    editionId: "china-development-strategy-policy-practice-ed1",
    volumeId: "china-development-strategy-policy-practice-ed1-v1",
    scope: "single-volume",
    format: "paperback",
    availability: "not-released",
    accessModel: "inquiry-only",
    license: "All Rights Reserved",
  },
  {
    id: "china-development-strategy-policy-practice-ed1-v2-pb",
    editionId: "china-development-strategy-policy-practice-ed1",
    volumeId: "china-development-strategy-policy-practice-ed1-v2",
    scope: "single-volume",
    format: "paperback",
    availability: "not-released",
    accessModel: "inquiry-only",
    license: "All Rights Reserved",
  },
  {
    id: "weight-of-institutions-ed1-pb",
    editionId: "weight-of-institutions-ed1",
    volumeId: "weight-of-institutions-ed1-v",
    scope: "single-volume",
    format: "paperback",
    availability: "not-released",
    accessModel: "inquiry-only",
    license: "All Rights Reserved",
  },
  {
    id: "century-of-reform-modern-china-ed1-pb",
    editionId: "century-of-reform-modern-china-ed1",
    volumeId: "century-of-reform-modern-china-ed1-v",
    scope: "single-volume",
    format: "paperback",
    availability: "not-released",
    accessModel: "inquiry-only",
    license: "All Rights Reserved",
  },
];
