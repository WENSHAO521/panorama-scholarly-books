"use client";

import { roleLabel, type AuthorSummary } from "@/data/authors";
import Container from "@/components/Container";
import Breadcrumb, { breadcrumbLabel } from "@/components/Breadcrumb";
import Monogram from "@/components/Monogram";
import BookCard from "@/components/BookCard";
import { pickLocale, localeHref, type Locale } from "@/lib/locale";

const copy = {
  en: {
    authors: "Authors",
    title: "Title",
    titles: "Titles",
    affiliation: "Affiliation",
  },
  "zh-Hant": {
    authors: "作者",
    title: "著作",
    titles: "著作",
    affiliation: "所屬機構",
  },
  "zh-Hans": {
    authors: "作者",
    title: "著作",
    titles: "著作",
    affiliation: "所属机构",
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

      <section className="pt-8 pb-2 lg:pt-12 lg:pb-4">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-6 items-start">
            <div className="md:col-span-2">
              <Monogram name={name} size="lg" />
            </div>
            <div className="md:col-span-9">
              <p className="kicker mb-3">{author.roles.map((r) => roleLabel(r, locale)).join(locale === "en" ? " · " : "、")}</p>
              <h1 className="type-h1">{name}</h1>
              {locale === "en" && author.romanizedName && author.romanizedName !== name && (
                <p className="lede mt-2">{author.romanizedName}</p>
              )}
              {(affiliation || author.orcid) && (
                <dl className="mt-4 grid gap-1 font-sans text-ui">
                  {affiliation && (
                    <div className="flex gap-2">
                      <dt className="text-ink-3">{t.affiliation}</dt>
                      <dd className="text-ink">{affiliation}</dd>
                    </div>
                  )}
                  {author.orcid && (
                    <div className="flex gap-2">
                      <dt className="text-ink-3">ORCID</dt>
                      <dd>
                        <a href={`https://orcid.org/${author.orcid}`} className="link tabular-nums">{author.orcid}</a>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              {bio && <p className="text-ink-2 mt-6 max-w-[44em]">{bio}</p>}
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <div className="py-12 lg:py-16">
          <h2 className="type-h2 mb-8">
            {author.books.length === 1 ? t.title : t.titles}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 gap-y-12">
            {author.books.map((book) => (
              <BookCard key={book.slug} book={book} locale={locale} />
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
