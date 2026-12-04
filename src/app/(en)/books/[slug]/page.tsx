import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { bookPages, getBookBySlug } from "@/data/books";
import BookDetailClient from "@/app/_pages/books/[slug]/BookDetailClient";
import { bookJsonLd, bookMetadata } from "@/lib/bookMetadata";
import { bookBreadcrumb } from "@/lib/structuredData";

export async function generateStaticParams() {
  return bookPages.map((book) => ({ slug: book.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const book = getBookBySlug((await params).slug);
  return book ? bookMetadata(book, "en") : {};
}

export default async function BookDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const book = getBookBySlug((await params).slug);
  if (!book) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(bookJsonLd(book, "en")) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(bookBreadcrumb(book, "en")) }} />
      <BookDetailClient book={book} locale="en" />
    </>
  );
}
