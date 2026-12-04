import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { catalogue, getBookBySlug } from "@/data/books";
import BookDetailClient from "@/app/_pages/books/[slug]/BookDetailClient";
import { urlSegmentToLocale } from "@/lib/locale";
import { bookJsonLd, bookMetadata } from "@/lib/bookMetadata";

export function generateStaticParams() {
  return ["zh-hant", "zh-hans"].flatMap((locale) => catalogue.map((book) => ({ locale, slug: book.slug })));
}

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const book = getBookBySlug(slug);
  return book ? bookMetadata(book, urlSegmentToLocale(locale)) : {};
}

export default async function LocaleBookDetailPage({ params }: { params: Params }) {
  const { locale: segment, slug } = await params;
  const locale = urlSegmentToLocale(segment);
  const book = getBookBySlug(slug);
  if (!book) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(bookJsonLd(book, locale)) }} />
      <BookDetailClient book={book} locale={locale} />
    </>
  );
}
