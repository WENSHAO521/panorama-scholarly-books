"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Book3D from "@/components/Book3D";
import Reveal from "@/components/motion/Reveal";
import { clothOf } from "@/data/cloth";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { localeHref, type Locale } from "@/lib/locale";
import { series, seriesTypeLabel } from "@/data/series";
import { getSeriesBooks } from "@/data/books";

const copy = {
  en: {
    eyebrow: "Catalogue",
    heading: "Book series",
    subheading:
      "Panorama Scholarly Books publishes a number of specialist book series, each with a defined editorial focus and disciplinary scope. Each entry states whether the series is open to proposals.",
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
    eyebrow: "出版目錄",
    heading: "書系",
    subheading: "Panorama Scholarly Books 下設多個專題書系，各有明確的編輯方向及學科範圍。各書系的徵稿狀態列於條目之中。",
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
    eyebrow: "出版目录",
    heading: "书系",
    subheading: "Panorama Scholarly Books 下设多个专题书系，各有明确的编辑方向及学科范围。各书系的征稿状态列于条目之中。",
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
  const joiner = locale === "en" ? ", " : "、";
  const typesLabel = locale === "en" ? "Accepted book types" : locale === "zh-Hant" ? "收錄類型" : "收录类型";

  return (
    <>
      <PageHeader title={t.heading} lede={t.subheading} photo="rylands-enclave" />

      <Container>
        <div className="records">
          {series.map((s) => {
            const href = localeHref(`/book-series/${s.id}`, locale);
            const books = getSeriesBooks(s.id);
            return (
              <Reveal as="article" key={s.id} id={s.id} className="group grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-5 py-10 lg:py-14">
                <div className="lg:col-span-5">
                  <p className="meta">{s.status[locale]} · {t.titles(books.length)}</p>
                  <h2 className="type-h2 mt-2 max-w-[18em]">
                    <Link href={href} className="draw">{s.title[locale]}</Link>
                  </h2>
                  {books.length > 0 && (
                    <div className="flex gap-3 mt-6">
                      {books.slice(0, 4).map((b) => (
                        <Link
                          key={b.slug}
                          href={localeHref(`/books/${b.slug}`, locale)}
                          aria-label={b.title}
                          className="w-28 rounded-[var(--radius-lg)]"
                        >
                          <div className="cloth cloth-tile" style={{ "--cloth": clothOf(b.workId) } as CSSProperties}>
                            <Book3D book={b} />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <div className="lg:col-span-7">
                  <p className="prose-reading">{s.scope[locale]}</p>
                  {!s.closedToProposals && (
                    <p className="text-ui mt-4">
                      <span className="text-ink-3">{typesLabel}{locale === "en" ? ": " : "："}</span>
                      {s.types.map((ty) => seriesTypeLabel(ty, locale)).join(joiner)}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6">
                    <Link href={href} className="link-arrow">{t.viewSeries}<ArrowRight size={14} aria-hidden="true" /></Link>
                    {!s.closedToProposals && (
                      <a href={`mailto:books@panorama-sg.com?subject=${encodeURIComponent(`Book Proposal: ${s.title.en}`)}`} className="link text-ui">
                        {t.submitToSeries}
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="panel p-6 lg:p-10 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-4">
          <h2 className="type-h3 lg:col-span-5">{t.note}</h2>
          <div className="prose-reading lg:col-span-7">
            <p>{t.noteP1} <Link href={localeHref("/for-authors", locale)} className="link">{t.authorGuidelines}</Link></p>
            <p>
              {t.noteP2Prefix}{" "}
              <a href="mailto:books@panorama-sg.com?subject=New%20Series%20Proposal" className="link">books@panorama-sg.com</a>
              {locale === "en" ? "." : "。"}
            </p>
          </div>
        </div>
      </Container>
    </>
  );
}
