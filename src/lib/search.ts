import type { Book } from "@/data/books";
import { searchCatalogue } from "@/lib/catalogue";

/**
 * Legacy entry point kept for compatibility: ranks `books` with the shared
 * catalogue search engine (src/lib/search/engine.ts).
 */
export function searchBooks(books: Book[], query: string): Book[] {
  if (!query.trim()) return books;
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  return searchCatalogue(query).map((slug) => bySlug.get(slug)).filter((b): b is Book => !!b);
}
