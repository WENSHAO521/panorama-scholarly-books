"use client";

import { roleLabel, type AuthorSummary } from "@/data/authors";
import Container from "@/components/Container";
import Breadcrumb, { breadcrumbLabel } from "@/components/Breadcrumb";
import { BookEntry } from "@/components/BookCard";
import { pickLocale, localeHref, type Locale } from "@/lib/locale";

const copy = {
  en: {
    authors: "Authors",
    title: "Title",
    titles: "Titles",
    affiliation: "Affiliation",
    viewBook: "View catalogue record",
  },
  "zh-Hant": {
    authors: "作者",
    title: "著作",
    titles: "著作",
    affiliation: "所屬機構",
    viewBook: "查看書目詳情",
  },
  "zh-Hans": {
    authors: "作者",
    title: "著作",
    titles: "著作",
    affiliation: "所属机构",
    viewBook: "查看书目详情",
  },
} as const;

export default function AuthorDetailClient({ author, locale }: { author: AuthorSummary; locale: Locale }) {
  const t = copy[locale];
  const bio = author.bio ? pickLocale(author.bio, author.bioZh, author.bioZhHans, locale) : undefined;
  const name = author.localizedNames?.[locale] ?? author.name;
  const affiliation = author.affiliation?.[locale] ?? author.affiliation?.en;

  return (
    <>
      <Breadcrumb label={breadcrumbLabel[locale]} trail={[{ label: t.authors, href: localeHref("/authors", locale) }]} current={name} />

      <Container>
        <div className="pt-10 pb-14 lg:pt-16 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 items-start">
          <div className="lg:col-span-5 enter">
            <p className="meta">{author.roles.map((r) => roleLabel(r, locale)).join(locale === "en" ? " · " : "、")}</p>
            <h1 className="type-title text-[clamp(2rem,1.5rem+2vw,3rem)] mt-2">{name}</h1>
            {locale === "en" && author.romanizedName && author.romanizedName !== name && (
              <p className="lede mt-2">{author.romanizedName}</p>
            )}
          </div>
          <div className="lg:col-span-7 enter-2">
            {bio && <p className="prose-reading">{bio}</p>}
            {(affiliation || author.orcid) && (
              <dl className="records mt-6 text-ui">
                {affiliation && (
                  <div className="flex gap-6 py-3">
                    <dt className="text-ink-3 w-24 shrink-0">{t.affiliation}</dt>
                    <dd>{affiliation}</dd>
                  </div>
                )}
                {author.orcid && (
                  <div className="flex gap-6 py-3">
                    <dt className="text-ink-3 w-24 shrink-0">ORCID</dt>
                    <dd><a href={`https://orcid.org/${author.orcid}`} className="link tabular-nums">{author.orcid}</a></dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </div>

        <h2 className="type-h2 mb-2">{author.books.length === 1 ? t.title : t.titles}</h2>
        <ul>
          {author.books.map((book) => (
            <li key={book.slug} className="py-8 lg:py-10 border-b border-line last:border-0">
              <BookEntry book={book} locale={locale} moreLabel={t.viewBook} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
