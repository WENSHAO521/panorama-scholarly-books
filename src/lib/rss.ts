/** Minimal RSS 2.0 writer for the static feeds. Items carry a date only when one is on record. */
export interface RssItem {
  title: string;
  link: string;
  description?: string;
  /** ISO date; omitted when the record has none (never made up). */
  date?: string;
  categories?: string[];
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function rss(channel: { title: string; link: string; self: string; description: string; language: string }, items: RssItem[]): string {
  const body = items
    .map((i) =>
      [
        "    <item>",
        `      <title>${esc(i.title)}</title>`,
        `      <link>${esc(i.link)}</link>`,
        `      <guid isPermaLink="true">${esc(i.link)}</guid>`,
        i.description ? `      <description>${esc(i.description)}</description>` : "",
        i.date ? `      <pubDate>${new Date(`${i.date}T00:00:00Z`).toUTCString()}</pubDate>` : "",
        ...(i.categories ?? []).map((c) => `      <category>${esc(c)}</category>`),
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(channel.title)}</title>
    <link>${esc(channel.link)}</link>
    <atom:link href="${esc(channel.self)}" rel="self" type="application/rss+xml"/>
    <description>${esc(channel.description)}</description>
    <language>${esc(channel.language)}</language>
${body}
  </channel>
</rss>
`;
}
