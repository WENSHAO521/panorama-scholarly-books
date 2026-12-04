import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAuthorBySlug, getAuthorPageSlugs } from "@/data/authors";
import AuthorDetailClient from "@/app/_pages/authors/[slug]/AuthorDetailClient";
import { localeAlternates } from "@/lib/seo";
import { authorBreadcrumb, personJsonLd } from "@/lib/structuredData";

export async function generateStaticParams() {
  return getAuthorPageSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) return {};

  return {
    title: author.name,
    description: author.bio
      ? author.bio.slice(0, 160)
      : `Titles by ${author.name}, published by Panorama Scholarly Books.`,
    // An older alias URL renders the same page, pointing search engines
    // at the primary one.
    ...(slug !== author.slug ? { robots: { index: false, follow: true } } : {}),
    alternates: localeAlternates(`/authors/${author.slug}`, "en"),
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(author, "en")) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(authorBreadcrumb(author, "en")) }} />
      <AuthorDetailClient author={author} locale="en" />
    </>
  );
}
