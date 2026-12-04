"use client";

import Link from "next/link";
import type { AuthorSummary } from "@/data/books";
import Container from "@/components/Container";
import Monogram from "@/components/Monogram";
import { nameRomanizations } from "@/data/books";
import BookCard from "@/components/BookCard";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { pickLocale, localeHref, type Locale } from "@/lib/locale";

const copy = {
  en: {
    backToAuthors: "Back to authors",
    eyebrow: "Author",
    title: "Title",
    titles: "Titles",
  },
  "zh-Hant": {
    backToAuthors: "返回作者列表",
    eyebrow: "作者",
    title: "著作",
    titles: "著作",
  },
  "zh-Hans": {
    backToAuthors: "返回作者列表",
    eyebrow: "作者",
    title: "著作",
    titles: "著作",
  },
} as const;

export default function AuthorDetailClient({ author, locale }: { author: AuthorSummary; locale: Locale }) {
  const t = copy[locale];
  const bio = author.bio ? pickLocale(author.bio, author.bioZh, author.bioZhHans, locale) : undefined;

  return (
    <>
      <div className="bg-stone-soft pt-6">
        <Container>
          <Link
            href={localeHref("/authors", locale)}
            className="font-sans text-meta text-ink-2 hover:text-brand transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft size={14} weight="light" />
            {t.backToAuthors}
          </Link>
        </Container>
      </div>

      <section className="bg-stone-soft border-b border-line pt-8 pb-12 lg:pt-10 lg:pb-16">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-6 items-start">
            <div className="md:col-span-2">
              <Monogram name={author.name} size="lg" />
            </div>
            <div className="md:col-span-9">
              <span className="rule-ww mb-5" aria-hidden="true" />
              <p className="rubric mb-3">{t.eyebrow}</p>
              <h1 className="type-h1">{author.name}</h1>
              {locale === "en" && nameRomanizations[author.name] && (
                <p className="lede mt-2">{nameRomanizations[author.name]}</p>
              )}
              {bio && <p className="text-ink-2 mt-6 max-w-[44em]">{bio}</p>}
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <div className="py-12 lg:py-16">
          <h2 className="type-h2 mb-8 border-t-[3px] border-brand pt-4">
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
