"use client";

import { roleLabel, type AuthorSummary } from "@/data/authors";
import Container from "@/components/Container";
import Monogram from "@/components/Monogram";
import { localeHref, type Locale } from "@/lib/locale";
import { commonLabel } from "@/lib/i18nLabels";

const copy = {
  en: {
    eyebrow: "Authors",
    heading: "Authors & editors",
    subheading: "Authors and editors of works published under the Panorama Scholarly Books imprint.",
    empty: "Author profiles will appear here as titles are published.",
    title: "title",
    titles: "titles",
  },
  "zh-Hant": {
    eyebrow: "作者",
    heading: "作者與主編",
    subheading: "於 Panorama Scholarly Books 出版著作之作者及主編。",
    empty: "作者簡介將於書目出版後顯示於此。",
    title: "本著作",
    titles: "本著作",
  },
  "zh-Hans": {
    eyebrow: "作者",
    heading: "作者与主编",
    subheading: "于 Panorama Scholarly Books 出版著作的作者及主编。",
    empty: "作者简介将于书目出版后显示于此。",
    title: "本著作",
    titles: "本著作",
  },
} as const;

export default function AuthorsPageClient({ authors, locale }: { authors: AuthorSummary[]; locale: Locale }) {
  const t = copy[locale];

  return (
    <>
      <section className="pt-10 pb-2 lg:pt-16 lg:pb-4">
        <Container>
          <p className="rubric mb-4">
            {t.eyebrow}
          </p>
          <h1 className="type-h1 mb-4">
            {t.heading}
          </h1>
          <p className="lede max-w-[62ch]">
            {t.subheading}
          </p>
        </Container>
      </section>

      <Container>
        <div className="py-12 lg:py-16">
          {authors.length === 0 ? (
            <p className="font-serif text-body text-ink-2">
              {t.empty}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {authors.map((author) => (
                // Plain <a>, not next/link — see the note on the author link
                // in books/[slug]/page.tsx: client-side transitions into a
                // unicode author slug 404 on this static host.
                <a
                  key={author.slug}
                  href={`${localeHref(`/authors/${author.slug}`, locale)}/`}
                  className="group flex items-center justify-between gap-4 border border-line p-6 hover:border-brand transition-colors"
                >
                  <div className="flex items-center gap-5">
                    <Monogram name={author.localizedNames?.[locale] ?? author.name} />
                    <div>
                    <p className="font-serif text-lead text-ink font-semibold group-hover:text-brand transition-colors">
                      {author.localizedNames?.[locale] ?? author.name}
                    </p>
                    <p className="font-sans text-meta text-ink-3 mt-1">
                      {locale === "en" && author.romanizedName && <>{author.romanizedName} · </>}
                      {author.roles.map((r) => roleLabel(r, locale)).join(locale === "en" ? ", " : "、")} · 
                      {author.books.length} {author.books.length === 1 ? t.title : t.titles}
                    </p>
                    </div>
                  </div>
                  <span className="font-sans text-meta text-brand shrink-0">{commonLabel("View", locale)}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
