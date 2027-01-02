import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import BookCard, { BookEntry } from "@/components/BookCard";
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
    viewBook: "View catalogue record",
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
    viewBook: "查看書目詳情",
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
    viewBook: "查看书目详情",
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
      <Breadcrumb label={t.breadcrumb} trail={[{ label: t.series, href: localeHref("/book-series", locale) }]} current={s.title[locale]} />

      <Container>
        <div className="pt-10 pb-12 lg:pt-16 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 items-start">
          <div className="lg:col-span-6 enter">
            <p className="meta">{s.status[locale]}</p>
            <h1 className="type-h1 mt-2 max-w-[16em]">{s.title[locale]}</h1>
            {locale !== "en" && <p className="meta mt-3" lang="en">{s.title.en}</p>}
          </div>
          <section aria-labelledby="h-scope" className="lg:col-span-6 enter-2">
            <h2 id="h-scope" className="meta mb-2">{t.aimsScope}</h2>
            <p className="lede max-w-[42em]">{s.scope[locale]}</p>
            <dl className="grid gap-4 mt-6 text-ui">
              {!s.closedToProposals && (
                <div>
                  <dt className="meta">{t.types}</dt>
                  <dd className="mt-0.5">{s.types.map((ty) => seriesTypeLabel(ty, locale)).join(joiner)}</dd>
                </div>
              )}
              {s.topics && s.topics.length > 0 && (
                <div>
                  <dt className="meta">{t.topics}</dt>
                  <dd className="mt-0.5">{s.topics.map((x) => x[locale] ?? x.en).filter(Boolean).join(joiner)}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <div className="grid gap-16 lg:gap-24">
          {[
            { id: "published", title: t.published, list: published },
            { id: "forthcoming", title: t.forthcoming, list: forthcoming },
          ]
            .filter((sec) => sec.list.length > 0)
            .map((sec) => (
              <section key={sec.id} aria-labelledby={`h-${sec.id}`}>
                <h2 id={`h-${sec.id}`} className="type-h2 mb-8">{sec.title}</h2>
                {sec.list.length === 1 ? (
                  <div className="records">
                    <div className="py-8 lg:py-10"><BookEntry book={sec.list[0]} locale={locale} moreLabel={t.viewBook} /></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 gap-y-12">
                    {sec.list.map((b) => <BookCard key={b.slug} book={b} locale={locale} />)}
                  </div>
                )}
              </section>
            ))}

          {((s.editors?.length ?? 0) > 0 || (s.board?.length ?? 0) > 0) && (
            <div className="grid sm:grid-cols-2 gap-12">
              {s.editors && s.editors.length > 0 && (
                <section aria-labelledby="h-editors">
                  <h2 id="h-editors" className="type-h2 mb-5">{t.editors}</h2>
                  <People people={s.editors} locale={locale} />
                </section>
              )}
              {s.board && s.board.length > 0 && (
                <section aria-labelledby="h-board">
                  <h2 id="h-board" className="type-h2 mb-5">{t.board}</h2>
                  <People people={s.board} locale={locale} />
                </section>
              )}
            </div>
          )}

          {!s.closedToProposals && (
            <section aria-labelledby="h-propose" className="panel p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-5 items-center">
              <div className="lg:col-span-7">
                <h2 id="h-propose" className="type-h2">{t.proposeHeading}</h2>
                {books.length === 0 && <p className="text-ink-2 mt-3">{t.none}</p>}
                <p className="text-ink-2 mt-2">{t.proposeBody}</p>
              </div>
              <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
                <a href={`mailto:books@panorama-sg.com?subject=${encodeURIComponent(`Book Proposal: ${s.title.en}`)}`} className="btn btn-primary">{t.propose}</a>
                <Link href={localeHref("/for-authors", locale)} className="btn btn-secondary !bg-white hover:!bg-stone">{t.guidelines}</Link>
              </div>
            </section>
          )}

          <nav aria-labelledby="h-others">
            <h2 id="h-others" className="type-h2 mb-6">{t.others}</h2>
            <ul className="grid sm:grid-cols-2 gap-x-12 border-t border-line">
              {others.map((o) => (
                <li key={o.id} className="border-b border-line">
                  <Link href={localeHref(`/book-series/${o.id}`, locale)} className="group keep-words flex items-center justify-between gap-4 py-4 text-body">
                    <span className="draw">{o.title[locale]}</span>
                    <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-ink-3 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </>
  );
}
