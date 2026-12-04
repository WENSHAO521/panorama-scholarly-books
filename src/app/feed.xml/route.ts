import { shelf, bookCredit } from "@/data/books";
import { urlFor } from "@/lib/seo";
import { rss } from "@/lib/rss";

export const dynamic = "force-static";

/** New titles: one item per public work (a multi-volume work once, as its set). */
export function GET() {
  const xml = rss(
    {
      title: "Panorama Scholarly Books: new titles",
      link: urlFor("/books", "en"),
      self: "https://books.panorama-sg.com/feed.xml",
      description: "New and forthcoming titles from Panorama Scholarly Books.",
      language: "en",
    },
    shelf.map((b) => ({
      title: b.titleTranslation ? `${b.title} (${b.titleTranslation})` : b.title,
      link: urlFor(`/books/${b.slug}`, "en"),
      description: [bookCredit(b), b.status === "Forthcoming" ? `Forthcoming ${b.publicationYear ?? ""}`.trim() : b.publicationYear ? `${b.publicationYear}` : "", b.abstract].filter(Boolean).join(". "),
      categories: b.subjectArea,
    })),
  );
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
