import { getAllAnnouncements } from "@/data/announcements";
import { urlFor } from "@/lib/seo";
import { rss } from "@/lib/rss";

export const dynamic = "force-static";

/** Notices from the News page, newest first. */
export function GET() {
  const xml = rss(
    {
      title: "Panorama Scholarly Books: news and notices",
      link: urlFor("/news", "en"),
      self: "https://books.panorama-sg.com/news/feed.xml",
      description: "Notices of changes to services, fees and policies.",
      language: "en",
    },
    getAllAnnouncements().map((a) => ({
      title: a.titleZh ? `${a.title} / ${a.titleZh}` : a.title,
      link: `${urlFor("/news", "en")}#${a.id}`,
      description: [`Effective ${a.effectiveDate}.`, a.reason, a.transition].filter(Boolean).join(" "),
      date: a.date,
    })),
  );
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
