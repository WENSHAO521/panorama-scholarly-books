import type { Metadata } from "next";
import FaqPageClient from "@/app/_pages/faq/FaqPageClient";
import { urlSegmentToLocale } from "@/lib/locale";
import { localeAlternates } from "@/lib/seo";

export function generateStaticParams() {
  return [{ locale: "zh-hant" }, { locale: "zh-hans" }];
}

const META = {
  "zh-Hant": { title: "常見問題", description: "投稿、審稿、費用、版權、開放獲取及訂購的常見問題。" },
  "zh-Hans": { title: "常见问题", description: "投稿、审稿、费用、版权、开放获取及订购的常见问题。" },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = urlSegmentToLocale((await params).locale);
  if (locale === "en") return {};
  return { title: META[locale].title, description: META[locale].description, alternates: localeAlternates("/faq", locale) };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const locale = urlSegmentToLocale((await params).locale);
  return <FaqPageClient locale={locale} />;
}
