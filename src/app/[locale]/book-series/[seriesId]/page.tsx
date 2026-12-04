import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SeriesDetailClient from "@/app/_pages/book-series/[seriesId]/SeriesDetailClient";
import { getSeries, series } from "@/data/series";
import { urlSegmentToLocale } from "@/lib/locale";
import { seriesMetadata, seriesJsonLd } from "@/lib/seriesMetadata";
import { seriesBreadcrumb } from "@/lib/structuredData";

export function generateStaticParams() {
  return ["zh-hant", "zh-hans"].flatMap((locale) => series.map((s) => ({ locale, seriesId: s.id })));
}

type Params = Promise<{ locale: string; seriesId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: seg, seriesId } = await params;
  const s = getSeries(seriesId);
  const locale = urlSegmentToLocale(seg);
  return s ? seriesMetadata(s, locale) : {};
}

export default async function LocaleSeriesPage({ params }: { params: Params }) {
  const { locale: seg, seriesId } = await params;
  const s = getSeries(seriesId);
  if (!s) notFound();
  const locale = urlSegmentToLocale(seg);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesJsonLd(s, locale)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesBreadcrumb(s, locale)) }} />
      <SeriesDetailClient series={s} locale={locale} />
    </>
  );
}
