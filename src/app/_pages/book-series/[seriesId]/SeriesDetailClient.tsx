import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/Container";
import BookCard from "@/components/BookCard";
import { getSeriesBooks } from "@/data/books";
import { series as allSeries, seriesTypeLabel, type BookSeries, type SeriesPerson } from "@/data/series";
import { localeHref, type Locale } from "@/lib/locale";

const copy = {
  en: {
    series: "Book series",
    breadcrumb: "Breadcrumb",
    aimsScope: "Aims and scope",
    types: "Accepted book types",
    topics: "Research topics",
    editors: "Series editors",
    board: "Editorial board",
    published: "Published in this series",
    forthcoming: "Forthcoming in this series",
    none: "No titles have been published in this series yet. The series is open for proposals.",
    proposeHeading: "Propose a book",
    proposeBody: "Proposals for this series go to the books editorial office. Please read the author guidelines first.",
    propose: "Submit a proposal to this series",
    guidelines: "Author guidelines",
    others: "Other series",
  },
  "zh-Hant": {
    series: "書系",
    breadcrumb: "導覽路徑",
    aimsScope: "宗旨與範疇",
    types: "收錄類型",
    topics: "研究主題",
    editors: "書系主編",
    board: "編輯委員會",
    published: "本書系已出版",
    forthcoming: "本書系即將出版",
    none: "本書系尚未出版圖書，現正接受出版計劃書。",
    proposeHeading: "投稿",
    proposeBody: "本書系的出版計劃書請寄圖書編輯部。投稿前請先閱讀作者投稿指南。",
    propose: "投稿至本書系",
    guidelines: "作者投稿指南",
    others: "其他書系",
  },
  "zh-Hans": {
    series: "书系",
    breadcrumb: "导航路径",
    aimsScope: "宗旨与范畴",
    types: "收录类型",
    topics: "研究主题",
    editors: "书系主编",
    board: "编辑委员会",
    published: "本书系已出版",
    forthcoming: "本书系即将出版",
    none: "本书系尚未出版图书，现正接受出版计划书。",
    proposeHeading: "投稿",
    proposeBody: "本书系的出版计划书请寄图书编辑部。投稿前请先阅读作者投稿指南。",
    propose: "投稿至本书系",
    guidelines: "作者投稿指南",
    others: "其他书系",
  },
} as const;

function People({ people, locale }: { people: SeriesPerson[]; locale: Locale }) {
  return (
    <ul className="grid gap-2">
      {people.map((p) => (
        <li key={p.name} className="font-sans text-ui text-ink">
          {p.name}
          {p.affiliation?.[locale] && <span className="text-ink-3"> · {p.affiliation[locale]}</span>}
        </li>
      ))}
    </ul>
  );
}

/**
 * One series. Only what the publisher has on record is shown: editors,
 * board and topics appear once they exist; titles appear once published
 * or announced in the series. Nothing is filled in to look complete.
 */
export default function SeriesDetailClient({ series: s, locale }: { series: BookSeries; locale: Locale }) {
  const t = copy[locale];
  const books = getSeriesBooks(s.id);
  const published = books.filter((b) => b.status === "Published");
  const forthcoming = books.filter((b) => b.status === "Forthcoming");
  const joiner = locale === "en" ? ", " : "、";
  const others = allSeries.filter((x) => x.id !== s.id);

  return (
    <>
      <Container>
        <nav aria-label={t.breadcrumb} className="pt-6 lg:pt-8">
          <ol className="flex items-center gap-2 font-sans text-meta text-ink-3 min-w-0">
            <li className="shrink-0">
              <Link href={localeHref("/book-series", locale)} className="inline-flex items-center gap-1.5 hover:text-seal hover:underline underline-offset-4">
                <ArrowLeft size={14} aria-hidden="true" />
                {t.series}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="min-w-0 truncate text-ink-2" aria-current="page">{s.title[locale]}</li>
          </ol>
        </nav>
      </Container>

      <section className="pt-8 lg:pt-12">
        <Container>
          <p className="rubric mb-4">{s.status[locale]}</p>
          <h1 className="type-h1 mb-4 max-w-[24em]">{s.title[locale]}</h1>
          {locale !== "en" && <p className="meta" lang="en">{s.title.en}</p>}
        </Container>
      </section>

      <Container>
        <div className="pt-8 pb-12 lg:pt-10 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-14">
          <div className="lg:col-span-8 grid gap-14 content-start min-w-0">
            <section aria-labelledby="h-scope">
              <h2 id="h-scope" className="type-h3 mb-5 border-t border-ink pt-5">{t.aimsScope}</h2>
              <p className="prose-reading">{s.scope[locale]}</p>
              <dl className="grid gap-5 mt-6">
                <div>
                  <dt className="meta">{t.types}</dt>
                  <dd className="font-sans text-ui text-ink mt-1">{s.types.map((ty) => seriesTypeLabel(ty, locale)).join(joiner)}</dd>
                </div>
                {s.topics && s.topics.length > 0 && (
                  <div>
                    <dt className="meta">{t.topics}</dt>
                    <dd className="font-sans text-ui text-ink mt-1">{s.topics.map((x) => x[locale] ?? x.en).filter(Boolean).join(joiner)}</dd>
                  </div>
                )}
              </dl>
            </section>

            {s.editors && s.editors.length > 0 && (
              <section aria-labelledby="h-editors">
                <h2 id="h-editors" className="type-h3 mb-5 border-t border-ink pt-5">{t.editors}</h2>
                <People people={s.editors} locale={locale} />
              </section>
            )}
            {s.board && s.board.length > 0 && (
              <section aria-labelledby="h-board">
                <h2 id="h-board" className="type-h3 mb-5 border-t border-ink pt-5">{t.board}</h2>
                <People people={s.board} locale={locale} />
              </section>
            )}

            {[
              { id: "published", title: t.published, list: published },
              { id: "forthcoming", title: t.forthcoming, list: forthcoming },
            ]
              .filter((sec) => sec.list.length > 0)
              .map((sec) => (
                <section key={sec.id} aria-labelledby={`h-${sec.id}`}>
                  <h2 id={`h-${sec.id}`} className="type-h3 mb-8 border-t border-ink pt-5">{sec.title}</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
                    {sec.list.map((b) => (
                      <BookCard key={b.slug} book={b} locale={locale} />
                    ))}
                  </div>
                </section>
              ))}
            {books.length === 0 && <p className="text-ink-2 border-t border-line pt-5">{t.none}</p>}
          </div>

          <aside className="lg:col-span-4 grid gap-10 content-start">
            <section aria-labelledby="h-propose" className="bg-stone-soft p-6">
              <h2 id="h-propose" className="type-h3 mb-3">{t.proposeHeading}</h2>
              <p className="text-ink-2 mb-5">{t.proposeBody}</p>
              <div className="flex flex-col gap-3">
                <a href={`mailto:books@panorama-sg.com?subject=${encodeURIComponent(`Book Proposal: ${s.title.en}`)}`} className="btn btn-ink justify-center">
                  {t.propose}
                </a>
                <Link href={localeHref("/for-authors", locale)} className="link font-sans text-ui">{t.guidelines}</Link>
              </div>
            </section>
            <nav aria-labelledby="h-others">
              <h2 id="h-others" className="eyebrow !text-ink-2 mb-3 border-t border-line pt-5">{t.others}</h2>
              <ul className="grid">
                {others.map((o) => (
                  <li key={o.id} className="border-b border-line-soft">
                    <Link href={localeHref(`/book-series/${o.id}`, locale)} className="block py-2.5 font-sans text-ui text-ink-2 hover:text-brand">
                      {o.title[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </Container>
    </>
  );
}
