"use client";

import Link from "next/link";
import Container from "@/components/Container";
import { localeHref, type Locale } from "@/lib/locale";
import { series, seriesTypeLabel } from "@/data/series";
import { getSeriesBooks } from "@/data/books";

const copy = {
  en: {
    eyebrow: "Book series",
    heading: "Book series",
    subheading:
      "Panorama Scholarly Books publishes a number of specialist book series, each with a defined editorial focus and disciplinary scope. All series are currently accepting proposals.",
    aimsScope: "Aims and scope",
    submitToSeries: "Submit a proposal to this series",
    authorGuidelines: "Author guidelines",
    viewSeries: "Series page",
    titles: (n: number) => (n === 0 ? "No titles yet" : n === 1 ? "1 title" : `${n} titles`),
    note: "Note",
    noteP1: "Books may be proposed for inclusion in a named series or as standalone titles under the Panorama Scholarly Books imprint. Inclusion in a series is determined during editorial review.",
    noteP2Prefix: "Proposals for new series and expressions of interest in serving as a series editor may be addressed to",
  },
  "zh-Hant": {
    eyebrow: "書系",
    heading: "書系",
    subheading: "Panorama Scholarly Books 下設多個專題書系，各有明確的編輯方向及學科範圍。目前各書系均在徵稿中。",
    aimsScope: "宗旨與範疇",
    submitToSeries: "投稿至本書系",
    authorGuidelines: "作者投稿指南",
    viewSeries: "書系頁面",
    titles: (n: number) => (n === 0 ? "暫無書目" : `${n} 種書目`),
    note: "說明",
    noteP1: "書稿可申請納入指定書系出版，亦可作為 Panorama Scholarly Books 品牌下的單行本出版。是否納入書系，於審稿過程中確定。",
    noteP2Prefix: "如擬申請設立新書系或擔任書系主編，請聯絡",
  },
  "zh-Hans": {
    eyebrow: "书系",
    heading: "书系",
    subheading: "Panorama Scholarly Books 下设多个专题书系，各有明确的编辑方向及学科范围。目前各书系均在征稿中。",
    aimsScope: "宗旨与范畴",
    submitToSeries: "投稿至本书系",
    authorGuidelines: "作者投稿指南",
    viewSeries: "书系页面",
    titles: (n: number) => (n === 0 ? "暂无书目" : `${n} 种书目`),
    note: "说明",
    noteP1: "书稿可申请纳入指定书系出版，也可作为 Panorama Scholarly Books 品牌下的单行本出版。是否纳入书系，于审稿过程中确定。",
    noteP2Prefix: "如拟申请设立新书系或担任书系主编，请联系",
  },
} as const;

export default function BookSeriesPageClient({ locale }: { locale: Locale }) {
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
        <div className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10">
          {/* Index of series, like a press's list of imprints */}
          <nav aria-label={t.heading} className="hidden lg:block lg:col-span-3">
            <ol className="sticky top-28 border-t border-ink pt-5 grid gap-1">
              {series.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="grid grid-cols-[2rem_1fr] py-1.5 font-sans text-ui text-ink-2 hover:text-brand transition-colors">
                    <span className="text-ink-3 tabular-nums text-meta pt-px">{String(i + 1).padStart(2, "0")}</span>
                    <span>{s.title[locale]}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="lg:col-span-9 grid gap-6">
            {series.map((s, i) => (
              <article key={s.id} id={s.id} className="scroll-mt-24 border border-line p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[3rem_1fr] gap-x-6 gap-y-4">
                <span className="font-serif text-h3 text-ink-3 tabular-nums leading-none">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-sans text-meta text-ink-3">
                    {s.status[locale]} · {t.titles(getSeriesBooks(s.id).length)}
                  </p>
                  <h2 className="type-h3 font-semibold mt-1">
                    <Link href={localeHref(`/book-series/${s.id}`, locale)} className="hover:text-brand transition-colors">
                      {s.title[locale]}
                    </Link>
                  </h2>
                  <dl className="mt-5 grid gap-4">
                    <div>
                      <dt className="meta">{t.aimsScope}</dt>
                      <dd className="text-ink-2 mt-1">{s.scope[locale]}</dd>
                    </div>
                    <div>
                      <dt className="meta">{locale === "en" ? "Accepted book types" : locale === "zh-Hant" ? "收錄類型" : "收录类型"}</dt>
                      <dd className="font-sans text-ui text-ink mt-1">{s.types.map((ty) => seriesTypeLabel(ty, locale)).join(locale === "en" ? ", " : "、")}</dd>
                    </div>
                  </dl>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mt-6">
                    <a href={`mailto:books@panorama-sg.com?subject=Book Proposal: ${s.title.en}`} className="btn btn-secondary">
                      {t.submitToSeries}
                    </a>
                    <Link href={localeHref(`/book-series/${s.id}`, locale)} className="link font-sans text-ui">
                      {t.viewSeries}
                    </Link>
                    <Link href={localeHref("/for-authors", locale)} className="link font-sans text-ui">
                      {t.authorGuidelines}
                    </Link>
                  </div>
                </div>
              </article>
            ))}

          {/* Note */}
          <div className="bg-stone-soft p-6 md:p-8 mt-6">
            <h2 className="type-h3 mb-3">
              {t.note}
            </h2>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-3">
              {t.noteP1}
            </p>
            <p className="font-serif text-body text-ink-2 leading-relaxed">
              {t.noteP2Prefix}{" "}
              <a
                href="mailto:books@panorama-sg.com?subject=New Series Proposal"
                className="link"
              >
                books@panorama-sg.com
              </a>
              .
            </p>
          </div>
          </div>
        </div>
      </Container>
    </>
  );
}
