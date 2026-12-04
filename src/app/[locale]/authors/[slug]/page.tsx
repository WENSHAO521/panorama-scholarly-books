import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAuthorBySlug, getAuthorPageSlugs } from "@/data/authors";
import AuthorDetailClient from "@/app/_pages/authors/[slug]/AuthorDetailClient";
import { urlSegmentToLocale, pickLocale } from "@/lib/locale";
import { localeAlternates } from "@/lib/seo";
import { authorBreadcrumb, personJsonLd } from "@/lib/structuredData";

export function generateStaticParams() {
  const slugs = getAuthorPageSlugs();
  return ["zh-hant", "zh-hans"].flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: localeSegment, slug } = await params;
  const locale = urlSegmentToLocale(localeSegment);
  const author = getAuthorBySlug(slug);
  if (!author) return {};

  const bio = author.bio ? pickLocale(author.bio, author.bioZh, author.bioZhHans, locale) : undefined;
  const fallbackDescription =
    locale === "zh-Hant"
      ? `${author.name} 在 Panorama Scholarly Books 出版的著作。`
      : `${author.name} 在 Panorama Scholarly Books 出版的著作。`;

  return {
    title: author.name,
    description: bio ? bio.slice(0, 160) : fallbackDescription,
    // An older alias URL renders the same page, pointing search engines
    // at the primary one.
    ...(slug !== author.slug ? { robots: { index: false, follow: true } } : {}),
    alternates: localeAlternates(`/authors/${author.slug}`, locale),
  };
}

export default async function LocaleAuthorPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeSegment, slug } = await params;
  const locale = urlSegmentToLocale(localeSegment);
  const author = getAuthorBySlug(slug);
  if (!author) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(author, locale)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(authorBreadcrumb(author, locale)) }} />
      <AuthorDetailClient author={author} locale={locale} />
    </>
  );
}
