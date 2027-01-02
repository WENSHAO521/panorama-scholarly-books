"use client";

import { roleLabel, type AuthorSummary } from "@/data/authors";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import BookCover from "@/components/BookCover";
import CoverTrail from "@/components/motion/CoverTrail";
import { bookLangTag } from "@/data/books";
import { localeHref, type Locale } from "@/lib/locale";

const copy = {
  en: {
    eyebrow: "Authors",
    heading: "Authors & editors",
    subheading: "Authors and editors of works published under the Panorama Scholarly Books imprint.",
    empty: "Author profiles will appear here as titles are published.",
  },
  "zh-Hant": {
    eyebrow: "作者",
    heading: "作者與主編",
    subheading: "於 Panorama Scholarly Books 出版著作之作者及主編。",
    empty: "作者簡介將於書目出版後顯示於此。",
  },
  "zh-Hans": {
    eyebrow: "作者",
    heading: "作者与主编",
    subheading: "于 Panorama Scholarly Books 出版著作的作者及主编。",
    empty: "作者简介将于书目出版后显示于此。",
  },
} as const;

export default function AuthorsPageClient({ authors, locale }: { authors: AuthorSummary[]; locale: Locale }) {
  const t = copy[locale];
  const joiner = locale === "en" ? ", " : "、";

  return (
    <>
      <PageHeader title={t.heading} lede={t.subheading} />

      <Container>
        {authors.length === 0 ? (
          <p className="text-ink-2">{t.empty}</p>
        ) : (
          <CoverTrail className="records" covers={authors.map((a) => a.books.slice(0, 2))}>
            {authors.map((author, i) => (
              // Plain <a>, not next/link: see the note on the author link in
              // books/[slug]/page.tsx. Client-side transitions into a unicode
              // author slug 404 on this static host.
              <li key={author.slug} data-trail={i}>
                <a
                  href={`${localeHref(`/authors/${author.slug}`, locale)}/`}
                  className="group grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-12 gap-x-6 gap-y-1 items-center py-6 lg:py-7"
                >
                  <span className="lg:col-span-5 min-w-0">
                    <span className="type-title text-[clamp(1.375rem,1.1rem+1.1vw,2rem)] inline-block transition-transform duration-500 ease-[var(--ease-spring)] lg:group-hover:translate-x-3">
                      {author.localizedNames?.[locale] ?? author.name}
                    </span>
                    {locale === "en" && author.romanizedName && <span className="text-ui text-ink-3 ml-3">{author.romanizedName}</span>}
                  </span>
                  <span className="meta lg:col-span-2 max-lg:row-start-2">{author.roles.map((r) => roleLabel(r, locale)).join(joiner)}</span>
                  <span className="lg:col-span-5 min-w-0 max-lg:hidden text-ui text-ink-2">
                    {author.books.map((b) => (
                      <span key={b.slug} className="block truncate" lang={bookLangTag(b)}>{b.title}</span>
                    ))}
                  </span>
                  <span aria-hidden="true" className="lg:hidden row-span-2 flex gap-2">
                    {author.books.slice(0, 2).map((b) => <span key={b.slug} className="w-10"><BookCover book={b} /></span>)}
                  </span>
                </a>
              </li>
            ))}
          </CoverTrail>
        )}
      </Container>
    </>
  );
}
