import type { MetadataRoute } from "next";
import { bookPages } from "@/data/books";
import { getAllAuthors } from "@/data/authors";
import { LOCALES } from "@/lib/locale";
import { series } from "@/data/series";
import { urlFor, localeAlternates } from "@/lib/seo";

export const dynamic = "force-static";

const staticRoutes = [
  "",
  "/about",
  "/authors",
  "/book-series",
  "/books",
  "/contact",
  "/distribution",
  "/for-authors",
  "/policies",
  "/policies/ai-use-policy",
  "/policies/authorship",
  "/policies/copyright",
  "/policies/open-access",
  "/policies/plagiarism",
  "/policies/publishing-ethics",
  "/publishing-services",
  "/faq",
  "/news",
  ...series.map((s) => `/book-series/${s.id}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.flatMap((route) =>
    LOCALES.map((locale) => ({
      url: urlFor(route, locale),
      changeFrequency: (route === "" || route === "/books" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: route === "" ? 1 : route === "/books" ? 0.9 : 0.6,
      alternates: localeAlternates(route, locale),
    }))
  );

  // The public catalogue is the only source: it never holds fixtures,
  // drafts or hidden records.
  const bookEntries: MetadataRoute.Sitemap = bookPages
    .flatMap((book) =>
      LOCALES.map((locale) => ({
        url: urlFor(`/books/${book.slug}`, locale),
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: localeAlternates(`/books/${book.slug}`, locale),
      }))
    );

  const authorEntries: MetadataRoute.Sitemap = getAllAuthors().flatMap((author) =>
    LOCALES.map((locale) => ({
      url: urlFor(`/authors/${author.slug}`, locale),
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: localeAlternates(`/authors/${author.slug}`, locale),
    }))
  );

  return [...staticEntries, ...bookEntries, ...authorEntries];
}
