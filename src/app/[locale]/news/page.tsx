import type { Metadata } from "next";
import NewsPageClient from "@/app/_pages/news/NewsPageClient";
import { urlSegmentToLocale } from "@/lib/locale";
import { localeAlternates } from "@/lib/seo";

export function generateStaticParams() {
  return [{ locale: "zh-hant" }, { locale: "zh-hans" }];
}

const META = {
  "zh-Hant": { title: "新聞與公告", description: "Panorama Scholarly Books 出版服務、費用及政策變更公告。" },
  "zh-Hans": { title: "新闻与公告", description: "Panorama Scholarly Books 出版服务、费用及政策变更公告。" },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = urlSegmentToLocale((await params).locale);
  if (locale === "en") return {};
  return { title: META[locale].title, description: META[locale].description, alternates: localeAlternates("/news", locale) };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const locale = urlSegmentToLocale((await params).locale);
  return <NewsPageClient locale={locale} />;
}
