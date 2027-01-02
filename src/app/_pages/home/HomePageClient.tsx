import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { bookCredit, bookLangTag, getFeatureBook, getShelfBook, type Book } from "@/data/books";
import { clothOf } from "@/data/cloth";
import { publications } from "@/data/publications";
import { featuredPublications } from "@/data/featured";
import { getHomeSections } from "@/domain/publishing/selectors";
import { series, seriesTypeLabel } from "@/data/series";
import Container from "@/components/Container";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import Book3D from "@/components/Book3D";
import BookCard from "@/components/BookCard";
import Reveal from "@/components/motion/Reveal";
import SpotlightGroup from "@/components/motion/Spotlight";
import { Photo } from "@/components/PageHeader";
import { bookTypeLabel, statusLabel, subjectLabel } from "@/lib/i18nLabels";
import { localeHref, pickLocale, type Locale } from "@/lib/locale";
import HomeStage, { StageActions, type StageBook } from "./HomeStage";

/*
 * Home page. The stage (one book at a time on its binding cloth); the
 * editors' featured title opened up; the other titles; subjects; the book
 * series; the ten publishing steps as three stacked sheets; and the two
 * audiences. Every title and number comes from the publication records.
 */

type T = Record<Locale, string>;

const ui = {
  en: {
    h1: "Rigorous research, made into books worth reading",
    lead: "Panorama Scholarly Books publishes scholarly monographs, edited volumes and research reports, each editorially evaluated before acceptance, in the humanities, social sciences and interdisciplinary fields, in Chinese and English.",
    browse: "Browse the catalogue",
    submit: "Submit a proposal",
    choose: "Choose a book",
    prev: "Previous book",
    next: "Next book",
    aims: "Aims and scope",
    accepts: "Accepted book types",
    seriesPage: "Series page",
    titles: "Other titles",
    titlesLead: "Published and forthcoming works. Each has its full catalogue record.",
    readMore: "About this book",
    seeAll: "Full catalogue",
    subjects: "Browse by subject",
    seriesTitle: "Eight series, seven open for proposals",
    seriesLead: "A series groups books by field. Each states its scope and the kinds of book it takes.",
    seeSeries: "All series",
    processTitle: "Ten steps in three stages",
    processLead: "Each step is confirmed to the author in writing. Initial editorial screening normally takes two to four weeks.",
    processLink: "The full process",
    authors: "For authors",
    authorsBody: "What we publish, what a proposal contains, manuscript length and format, and how review works.",
    guidelines: "Author guidelines",
    libraries: "For libraries and booksellers",
    librariesBody: "Print and electronic editions, ISBNs, open-access titles and how to order.",
    distribution: "Distribution and orders",
  },
  "zh-Hant": {
    h1: "讓每一項嚴謹的研究，都成為值得細讀的書",
    lead: "Panorama Scholarly Books 出版人文學科、社會科學及跨學科領域的學術專著、編著文集與研究報告，書稿均經審稿，以中文和英文出版。",
    browse: "瀏覽全部書目",
    submit: "提交出版計劃書",
    choose: "選擇一本書",
    prev: "上一本書",
    next: "下一本書",
    aims: "宗旨與範疇",
    accepts: "收錄類型",
    seriesPage: "書系頁面",
    titles: "其他書目",
    titlesLead: "已出版及即將出版的著作，各附完整書目資料。",
    readMore: "關於本書",
    seeAll: "全部書目",
    subjects: "按學科瀏覽",
    seriesTitle: "八個書系，其中七個接受投稿",
    seriesLead: "書系按學科領域歸類圖書，每個書系載明收錄範圍與所收圖書類型。",
    seeSeries: "全部書系",
    processTitle: "三個階段，十個步驟",
    processLead: "每一步都以書面通知作者。編輯部初審一般需時二至四週。",
    processLink: "完整出版流程",
    authors: "作者投稿",
    authorsBody: "收稿範圍、出版計劃書內容、書稿篇幅與格式，以及審稿方式。",
    guidelines: "作者投稿指南",
    libraries: "圖書館及書商",
    librariesBody: "紙本與電子版本、書號、開放獲取書目及訂購方式。",
    distribution: "發行與訂購",
  },
  "zh-Hans": {
    h1: "让每一项严谨的研究，都成为值得细读的书",
    lead: "Panorama Scholarly Books 出版人文学科、社会科学及跨学科领域的学术专著、编著文集与研究报告，书稿均经审稿，以中文和英文出版。",
    browse: "浏览全部书目",
    submit: "提交出版计划书",
    choose: "选择一本书",
    prev: "上一本书",
    next: "下一本书",
    aims: "宗旨与范畴",
    accepts: "收录类型",
    seriesPage: "书系页面",
    titles: "其他书目",
    titlesLead: "已出版及即将出版的著作，各附完整书目资料。",
    readMore: "关于本书",
    seeAll: "全部书目",
    subjects: "按学科浏览",
    seriesTitle: "八个书系，其中七个接受投稿",
    seriesLead: "书系按学科领域归类图书，每个书系载明收录范围与所收图书类型。",
    seeSeries: "全部书系",
    processTitle: "三个阶段，十个步骤",
    processLead: "每一步都以书面通知作者。编辑部初审一般需时二至四周。",
    processLink: "完整出版流程",
    authors: "作者投稿",
    authorsBody: "收稿范围、出版计划书内容、书稿篇幅与格式，以及审稿方式。",
    guidelines: "作者投稿指南",
    libraries: "图书馆及书商",
    librariesBody: "纸本与电子版本、书号、开放获取书目及订购方式。",
    distribution: "发行与订购",
  },
} as const;

/** The ten steps of the For authors page, grouped into three stages. */
const stages: { title: T; steps: T[]; photo: string }[] = [
  {
    title: { en: "Submission and review", "zh-Hant": "投稿與審稿", "zh-Hans": "投稿与审稿" },
    steps: [
      { en: "Proposal submission", "zh-Hant": "投稿", "zh-Hans": "投稿" },
      { en: "Initial editorial screening", "zh-Hant": "編輯初審", "zh-Hans": "编辑初审" },
      { en: "Editorial evaluation", "zh-Hant": "編輯複審", "zh-Hans": "编辑复审" },
      { en: "Publication decision", "zh-Hant": "審稿結論", "zh-Hans": "审稿结论" },
    ],
    photo: "open-book",
  },
  {
    title: { en: "Agreement and rights", "zh-Hant": "協議與版權", "zh-Hans": "协议与版权" },
    steps: [
      { en: "Publishing agreement and payment", "zh-Hant": "簽訂出版協議及付款", "zh-Hans": "签订出版协议及付款" },
      { en: "Rights and metadata verification", "zh-Hant": "版權及書目元數據核實", "zh-Hans": "版权及书目元数据核实" },
    ],
    photo: "wolf-law-library",
  },
  {
    title: { en: "Production and publication", "zh-Hant": "製作與出版", "zh-Hans": "制作与出版" },
    steps: [
      { en: "Production", "zh-Hant": "編輯製作", "zh-Hans": "编辑制作" },
      { en: "ISBN assignment and final approval", "zh-Hant": "分配書號及終審", "zh-Hans": "分配书号及终审" },
      { en: "Publication", "zh-Hant": "出版", "zh-Hans": "出版" },
      { en: "Registration, deposit and archiving", "zh-Hant": "登記、送存及存檔", "zh-Hans": "登记、送存及存档" },
    ],
    photo: "book-stack",
  },
];

/** First sentences of an abstract, up to roughly two lines of a column. */
function opening(text: string, max = 2): string {
  const parts = text.match(/[^。.!?！？]+(?:[。！？]|[.!?](?=\s|$))/gu) ?? [text];
  return parts.slice(0, max).join(" ").replace(/\s+(?=[　-鿿])/gu, "").trim();
}

const shelfOf = (workIds: string[]) => workIds.map(getShelfBook).filter((b): b is Book => !!b);

/** Stage and sheets read in the colours of the titles already on the page. */
const sheetCloth = ["#2f4450", "#40533f", "#6b4a28"];

export default function HomePageClient({ locale }: { locale: Locale }) {
  const u = ui[locale];
  const sections = getHomeSections(publications, featuredPublications);
  const feature = sections.featured;
  const book = feature ? getFeatureBook(feature) : undefined;
  const others = shelfOf([...new Set([...sections.published, ...sections.forthcoming, ...sections.openAccess].map((w) => w.id))]).filter((b) => b.workId !== book?.workId);
  const href = (b: Book) => localeHref(`/books/${b.slug}`, locale);

  const stage: StageBook[] = [...(book ? [book] : []), ...others].slice(0, 5).map((b, i) => ({
    slug: b.slug,
    href: href(b),
    title: b.title,
    lang: bookLangTag(b),
    credit: bookCredit(b),
    facts: [b.status === "Forthcoming" ? statusLabel("Forthcoming", locale) : bookTypeLabel(b.bookType, locale), b.publicationYear].filter(Boolean).join(" · "),
    cloth: clothOf(b.workId),
    cover: <Book3D book={b} eager={i === 0} />,
  }));

  const subjectCounts = new Map<string, number>();
  for (const w of [...sections.published, ...sections.forthcoming, ...(feature ? [feature.work] : [])])
    for (const id of w.subjectIds) subjectCounts.set(id, (subjectCounts.get(id) ?? 0) + 1);
  const subjects = publications.subjects
    .filter((s) => subjectCounts.has(s.id))
    .map((s) => ({ id: s.id, label: subjectLabel(s.label.en, locale), count: subjectCounts.get(s.id)! }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

  const booksHref = localeHref("/books", locale);
  const abstract = book ? pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale) : "";
  const clauses = locale === "en" ? u.h1.split(/(?<=,) /) : u.h1.split(/(?<=，)/);

  return (
    <>
      <HomeStage books={stage} labels={{ choose: u.choose, prev: u.prev, next: u.next, read: u.readMore }}>
        <h1 id="home-title" className="type-display max-w-[13em]">
          {/* Chinese headlines break at the comma, never mid-phrase. */}
          {clauses.map((part, i) => (
            <span key={part}>
              <span className="focus-in" style={{ animationDelay: `${i * 140}ms` }}>{part}</span>{" "}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-[36em] text-white/90 enter-2">{u.lead}</p>
        <StageActions browse={{ href: booksHref, label: u.browse }} submit={{ href: localeHref("/for-authors", locale), label: u.submit }} />
      </HomeStage>
      <AnnouncementBanner locale={locale} />

      {/* ── The featured title, opened ─────────────────────────────── */}
      {book && abstract && (
        <section aria-labelledby="home-feature" className="section">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8">
              <Reveal className="lg:col-span-4">
                <h2 id="home-feature" lang={bookLangTag(book)} className="type-title text-[clamp(1.5rem,1.25rem+1vw,2rem)]">{book.title}</h2>
                {locale === "en" && book.titleTranslation && <p className="text-ink-2 mt-2">{book.titleTranslation}</p>}
                <p className="meta mt-3" lang={bookLangTag(book)}>{bookCredit(book)}</p>
              </Reveal>
              <Reveal className="lg:col-span-7 lg:col-start-6" delay={80}>
                <p className="font-serif text-[clamp(1.0625rem,1rem+0.45vw,1.375rem)] leading-[1.75] text-ink">{opening(abstract)}</p>
                <Link href={href(book)} className="btn btn-primary mt-8">
                  {u.readMore}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
          </Container>
        </section>
      )}

      {/* ── Other titles ───────────────────────────────────────────── */}
      {others.length > 0 && (
        <section aria-labelledby="home-titles" className="section">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 mb-9">
              <div>
                <h2 id="home-titles" className="type-h2">{u.titles}</h2>
                <p className="text-ink-2 mt-2">{u.titlesLead}</p>
              </div>
              <Link href={booksHref} className="btn btn-secondary">{u.seeAll}<ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <div className={`grid grid-cols-2 ${others.length === 3 ? "md:grid-cols-3" : "lg:grid-cols-4"} gap-x-4 sm:gap-x-5 gap-y-10`}>
              {others.slice(0, 8).map((b, i) => (
                <Reveal key={b.slug} delay={(i % 4) * 70}><BookCard book={b} locale={locale} /></Reveal>
              ))}
            </div>
            {subjects.length > 0 && (
              <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-4">
                <h3 className="type-h3 lg:col-span-3 pt-1.5">{u.subjects}</h3>
                <ul className="lg:col-span-9 flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <li key={s.id}>
                      <Link href={`${booksHref}?subject=${encodeURIComponent(s.id)}`} className="chip">
                        {s.label}
                        <span className="text-meta text-ink-3 tabular-nums">{s.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── Series ─────────────────────────────────────────────────── */}
      <section aria-labelledby="home-series" className="section">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-32">
                <h2 id="home-series" className="type-h2">{u.seriesTitle}</h2>
                <p className="text-ink-2 mt-4 max-w-[30em]">{u.seriesLead}</p>
                <Link href={localeHref("/book-series", locale)} className="btn btn-secondary mt-7">{u.seeSeries}<ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
            <div className="lg:col-span-8 records">
              {series.map((s, i) => (
                <details key={s.id} name="home-series" className="fold group" open={i === 0}>
                  <summary className="flex items-center justify-between gap-6 py-5 text-h4 font-medium keep-words">
                    {s.title[locale]}
                    <Plus size={18} aria-hidden="true" className="fold-mark shrink-0 text-ink-3 group-hover:text-ink" />
                  </summary>
                  <div className="pb-7 grid sm:grid-cols-[minmax(0,1fr)_12rem] gap-x-10 gap-y-4">
                    <div>
                      <p className="text-ink-2">{s.scope[locale]}</p>
                      <Link href={localeHref(`/book-series/${s.id}`, locale)} className="link-arrow mt-4">{u.seriesPage}<ArrowRight size={14} aria-hidden="true" /></Link>
                    </div>
                    {!s.closedToProposals && (
                      <div>
                        <p className="meta">{u.accepts}</p>
                        <p className="text-ui mt-1">{s.types.map((ty) => seriesTypeLabel(ty, locale)).join(locale === "en" ? ", " : "、")}</p>
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ── Process: three sheets that stack as the page scrolls ───── */}
      <section aria-labelledby="home-process" className="section">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 mb-9">
            <div className="max-w-[38em]">
              <h2 id="home-process" className="type-h2">{u.processTitle}</h2>
              <p className="text-ink-2 mt-3">{u.processLead}</p>
            </div>
            <Link href={`${localeHref("/for-authors", locale)}#review-process`} className="btn btn-secondary">{u.processLink}<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ol>
            {stages.map((st, i) => (
              <li key={st.title.en} className="lg:sticky mb-5" style={{ top: `${6.5 + i * 1.25}rem` }}>
                <div className="cloth on-cloth grid grid-cols-1 lg:grid-cols-2 shadow-[0_-18px_40px_-30px_rgb(0_0_0/0.6)]" style={{ "--cloth": sheetCloth[i] } as CSSProperties}>
                  <div className="p-7 sm:p-10 lg:p-14 lg:min-h-[24rem] flex flex-col">
                    <h3 className="type-h2">{st.title[locale]}</h3>
                    <ol className="mt-8 lg:mt-auto" start={stages.slice(0, i).reduce((n, x) => n + x.steps.length, 1)}>
                      {st.steps.map((step, k) => (
                        <li key={step.en} className="flex items-baseline gap-4 py-2.5 border-t border-white/20">
                          <span className="w-6 text-meta text-white/75 tabular-nums">{stages.slice(0, i).reduce((n, x) => n + x.steps.length, 1) + k}</span>
                          {step[locale]}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <Photo name={st.photo} className="!rounded-none max-lg:aspect-[16/9] max-lg:order-first lg:h-full lg:absolute lg:right-0 lg:w-1/2" sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── Authors and libraries ──────────────────────────────────── */}
      <section className="section">
        <Container>
          <SpotlightGroup className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { id: "home-authors", title: u.authors, body: u.authorsBody, href: localeHref("/for-authors", locale), link: u.guidelines },
              { id: "home-libraries", title: u.libraries, body: u.librariesBody, href: localeHref("/distribution", locale), link: u.distribution },
            ].map((c) => (
              <Link key={c.id} href={c.href} className="spot group p-7 sm:p-10 flex flex-col min-h-[15rem]" aria-labelledby={c.id}>
                <h2 id={c.id} className="type-h2">{c.title}</h2>
                <p className="text-ink-2 mt-3 max-w-[32em]">{c.body}</p>
                <span className="link-arrow mt-auto pt-8">{c.link}<ArrowRight size={14} aria-hidden="true" /></span>
              </Link>
            ))}
          </SpotlightGroup>
        </Container>
      </section>
    </>
  );
}
