import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SeriesDetailClient from "@/app/_pages/book-series/[seriesId]/SeriesDetailClient";
import { getSeries, series } from "@/data/series";
import { seriesMetadata, seriesJsonLd } from "@/lib/seriesMetadata";
import { seriesBreadcrumb } from "@/lib/structuredData";

export function generateStaticParams() {
  return series.map((s) => ({ seriesId: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ seriesId: string }> }): Promise<Metadata> {
  const s = getSeries((await params).seriesId);
  return s ? seriesMetadata(s, "en") : {};
}

export default async function SeriesPage({ params }: { params: Promise<{ seriesId: string }> }) {
  const s = getSeries((await params).seriesId);
  if (!s) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesJsonLd(s, "en")) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesBreadcrumb(s, "en")) }} />
      <SeriesDetailClient series={s} locale="en" />
    </>
  );
}
