/**
 * Display labels for publication-model ids (formats, availability). One
 * place, so the catalogue filters and the book page use the same words.
 */
import type { Availability, ProductFormat } from "@/domain/publishing/types";
import type { Locale } from "@/lib/locale";

type L = Record<Locale, string>;

export const FORMAT_LABELS: Record<ProductFormat, L> = {
  hardcover: { en: "Hardcover", "zh-Hant": "精裝", "zh-Hans": "精装" },
  paperback: { en: "Paperback", "zh-Hant": "平裝", "zh-Hans": "平装" },
  pdf: { en: "PDF", "zh-Hant": "PDF", "zh-Hans": "PDF" },
  epub: { en: "EPUB", "zh-Hant": "EPUB", "zh-Hans": "EPUB" },
  other: { en: "Other", "zh-Hant": "其他", "zh-Hans": "其他" },
};

export const AVAILABILITY_LABELS: Record<Availability, L> = {
  "not-released": { en: "Not yet released", "zh-Hant": "尚未發行", "zh-Hans": "尚未发行" },
  available: { en: "Available", "zh-Hant": "可訂購", "zh-Hans": "可订购" },
  preorder: { en: "Pre-order", "zh-Hant": "可預訂", "zh-Hans": "可预订" },
  "out-of-stock": { en: "Out of stock", "zh-Hant": "暫時缺貨", "zh-Hans": "暂时缺货" },
  "not-for-sale": { en: "Not for sale", "zh-Hant": "非賣品", "zh-Hans": "非卖品" },
  discontinued: { en: "Discontinued", "zh-Hant": "已停止發行", "zh-Hans": "已停止发行" },
  "inquiry-only": { en: "By enquiry", "zh-Hant": "諮詢訂購", "zh-Hans": "咨询订购" },
};

export const formatName = (f: ProductFormat, locale: Locale) => FORMAT_LABELS[f][locale];
export const availabilityName = (a: Availability, locale: Locale) => AVAILABILITY_LABELS[a][locale];
