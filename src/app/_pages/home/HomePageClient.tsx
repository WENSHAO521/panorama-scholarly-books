import Link from "next/link";
import { bookLangTag, catalogue, getFeatureBook, getShelfBook, nameRomanizations, shelf, type Book } from "@/data/books";
import { publications } from "@/data/publications";
import { featuredPublications } from "@/data/featured";
import { getHomeSections } from "@/domain/publishing/selectors";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { series, seriesTypeLabel } from "@/data/series";
import Container from "@/components/Container";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import BookCard, { BookRow, volumeCountLabel } from "@/components/BookCard";
import { Photo } from "@/components/PageHeader";
import { bookTypeLabel, statusLabel, subjectLabel } from "@/lib/i18nLabels";
import { localeHref, pickLocale, type Locale } from "@/lib/locale";

/*
 * Home page (Books 2.0 design). A hero with the imprint's one-line identity
 * and every real cover; real counts; the editors' featured title
 * (src/data/featured.ts); published, forthcoming and open-access titles;
 * subjects; the seven series; the publishing process on the ink band; and
 * the two audiences (authors, libraries). Every number and every title is
 * derived from the publication records; sections with nothing to show
 * disappear. A multi-volume work is linked as its set.
 */

type T = Record<Locale, string>;

const ui = {
  en: {
    h1: "Rigorous research, made into books worth reading",
    lead: "Panorama Scholarly Books publishes peer-reviewed monographs, edited volumes and research reports in the humanities, social sciences and interdisciplinary fields, in Chinese and English.",
    browse: "Browse the catalogue",
    submit: "Submit a proposal",
    stats: { works: "titles", volumes: "volumes", series: "series open for proposals", languages: "languages" },
    feature: "Featured title",
    by: "By",
    readMore: "About this book",
    published: "Latest publications",
    forthcoming: "Forthcoming",
    openAccess: "Open access",
    seeAll: "Full catalogue",
    subjects: "Browse by subject",
    seriesTitle: "Seven series, each open for proposals",
    seriesLead: "A series groups books by field. Each states its scope and the kinds of book it takes.",
    seeSeries: "All series",
    processKicker: "From proposal to publication",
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
    stats: { works: "種書目", volumes: "冊", series: "個書系接受投稿", languages: "種出版語言" },
    feature: "新書推介",
    by: "作者",
    readMore: "關於本書",
    published: "最新出版",
    forthcoming: "即將出版",
    openAccess: "開放獲取",
    seeAll: "全部書目",
    subjects: "按學科瀏覽",
    seriesTitle: "七個書系，均接受投稿",
    seriesLead: "書系按學科領域歸類圖書，每個書系載明收錄範圍與所收圖書類型。",
    seeSeries: "全部書系",
    processKicker: "從投稿到出版",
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
    stats: { works: "种书目", volumes: "册", series: "个书系接受投稿", languages: "种出版语言" },
    feature: "新书推介",
    by: "作者",
    readMore: "关于本书",
    published: "最新出版",
    forthcoming: "即将出版",
    openAccess: "开放获取",
    seeAll: "全部书目",
    subjects: "按学科浏览",
    seriesTitle: "七个书系，均接受投稿",
    seriesLead: "书系按学科领域归类图书，每个书系载明收录范围与所收图书类型。",
    seeSeries: "全部书系",
    processKicker: "从投稿到出版",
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
    photo: "nbu-reading-room",
  },
  {
    title: { en: "Production and publication", "zh-Hant": "製作與出版", "zh-Hans": "制作与出版" },
    steps: [
      { en: "Production", "zh-Hant": "編輯製作", "zh-Hans": "编辑制作" },
      { en: "ISBN assignment and final approval", "zh-Hant": "分配書號及終審", "zh-Hans": "分配书号及终审" },
      { en: "Publication", "zh-Hant": "出版", "zh-Hans": "出版" },
      { en: "Registration, deposit and archiving", "zh-Hant": "登記、送存及存檔", "zh-Hans": "登记、送存及存档" },
    ],
    photo: "latrobe-desks",
  },
];

/** First sentences of an abstract, up to roughly two lines of a column. */
function opening(text: string, max = 2): string {
  const parts = text.match(/[^。.!?！？]+(?:[。！？]|[.!?](?=\s|$))/gu) ?? [text];
  return parts.slice(0, max).join(" ").replace(/\s+(?=[　-鿿])/gu, "").trim();
}

function SectionHead({ id, title, lead, href, linkLabel, kicker }: { id?: string; title: string; lead?: string; href?: string; linkLabel?: string; kicker?: string }) {
  return (
    <div className="section-head">
      <div>
        {kicker && <p className="kicker mb-4">{kicker}</p>}
        <h2 id={id} className="type-h2">{title}</h2>
        {lead && <p>{lead}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="btn btn-secondary shrink-0">
          {linkLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

const SHELF_LIMIT = 8;

/** One title gets a wide row, two share the width, three or more a grid. */
function Shelf({ books, locale }: { books: Book[]; locale: Locale }) {
  const shown = books.slice(0, SHELF_LIMIT);
  if (shown.length <= 2)
    return (
      <div className={`grid grid-cols-1 ${shown.length === 2 ? "md:grid-cols-2" : ""} gap-x-12 gap-y-12`}>
        {shown.map((b) => (
          <BookRow key={b.slug} book={b} locale={locale} />
        ))}
      </div>
    );
  const cols = shown.length === 3 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2 lg:grid-cols-4";
  return (
    <div className={`grid ${cols} gap-x-5 sm:gap-x-8 gap-y-12`}>
      {shown.map((b) => (
        <BookCard key={b.slug} book={b} locale={locale} />
      ))}
    </div>
  );
}

const shelfOf = (workIds: string[]) => workIds.map(getShelfBook).filter((b): b is Book => !!b);

export default function HomePageClient({ locale }: { locale: Locale }) {
  const u = ui[locale];
  const sections = getHomeSections(publications, featuredPublications);
  const feature = sections.featured;
  const book = feature ? getFeatureBook(feature) : undefined;
  const published = shelfOf(sections.published.map((w) => w.id));
  const forthcoming = shelfOf(sections.forthcoming.map((w) => w.id));
  const listed = new Set([...published.slice(0, SHELF_LIMIT), ...forthcoming.slice(0, SHELF_LIMIT)].map((b) => b.workId));
  const openAccess = shelfOf(sections.openAccess.map((w) => w.id).filter((id) => !listed.has(id)));

  const subjectCounts = new Map<string, number>();
  for (const w of [...sections.published, ...sections.forthcoming, ...(feature ? [feature.work] : [])])
    for (const id of w.subjectIds) subjectCounts.set(id, (subjectCounts.get(id) ?? 0) + 1);
  const subjects = publications.subjects
    .filter((s) => subjectCounts.has(s.id))
    .map((s) => ({ id: s.id, label: subjectLabel(s.label.en, locale), count: subjectCounts.get(s.id)! }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

  // Real counts from the public records.
  const languages = new Set(catalogue.map((b) => b.language.split("-")[0]));
  const stats = [
    { n: shelf.length, label: u.stats.works },
    { n: catalogue.length, label: u.stats.volumes },
    { n: series.length, label: u.stats.series },
    { n: languages.size, label: u.stats.languages },
  ];

  // Hero: every public cover; a volume links to its set.
  const heroCovers = catalogue
    .filter((b) => b.coverImage)
    .slice(0, 5)
    .map((b) => ({ book: b, href: localeHref(`/books/${(b.workId && getShelfBook(b.workId)?.slug) || b.slug}`, locale) }));

  const lang = book ? bookLangTag(book) : undefined;
  const [cw, ch] = book?.coverSize ?? [800, 1200];
  const author = book ? book.authors[0] ?? book.editors[0] ?? "" : "";
  const roman = locale === "en" ? nameRomanizations[author] : undefined;
  const bookHref = book ? localeHref(`/books/${book.slug}`, locale) : "";
  const booksHref = localeHref("/books", locale);
  const abstract = book ? pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale) : "";

  return (
    <>
      <AnnouncementBanner locale={locale} />

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section aria-labelledby="home-title" className="pt-12 lg:pt-20">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 items-end enter">
            <div className="lg:col-span-7">
              <h1 id="home-title" className="type-display max-w-[14em]">{u.h1}</h1>
            </div>
            <div className="lg:col-span-5">
              <p className="lede">{u.lead}</p>
              <div className="flex flex-wrap gap-3 mt-7">
                <Link href={booksHref} className="btn btn-primary">
                  {u.browse}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href={localeHref("/for-authors", locale)} className="btn btn-secondary">{u.submit}</Link>
              </div>
            </div>
          </div>

          {heroCovers.length > 0 && (
            <div className="mt-12 lg:mt-16 rounded-[var(--radius-xl)] bg-stone px-5 sm:px-10 lg:px-16 pt-10 sm:pt-14 lg:pt-20 overflow-hidden enter-2">
              <ul className="flex items-end justify-center gap-3 sm:gap-6 lg:gap-10">
                {heroCovers.map(({ book: b, href }, i) => {
                  const [w, h] = b.coverSize ?? [800, 1200];
                  return (
                    <li key={b.slug} className={`w-[min(23%,15rem)] ${i > 2 ? "max-sm:hidden" : ""} max-sm:w-[30%]`}>
                      <Link href={href} className="group block" tabIndex={-1} aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={b.coverImage}
                          width={w}
                          height={h}
                          alt=""
                          fetchPriority={i < 2 ? "high" : undefined}
                          className="book-frame block w-full h-auto translate-y-[6%] transition-transform duration-500 ease-[var(--ease-quiet)] group-hover:translate-y-[2%]"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 mt-12 lg:mt-14">
            {stats.map((s) => (
              <div key={s.label} className="border-t border-line pt-5">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="stat-num block">{s.n}</span>
                  <span className="block mt-2 font-sans text-ui text-ink-2">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── Featured title ─────────────────────────────────────────── */}
      {book && (
        <section aria-labelledby="featured-title" className="section">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-center">
              <Link
                href={bookHref}
                className="group lg:col-span-5 flex items-center justify-center rounded-[var(--radius-xl)] bg-stone px-[18%] py-12 sm:py-16"
                tabIndex={-1}
                aria-hidden="true"
              >
                <span className="hero-cover block w-full max-w-[300px] transition-transform duration-500 ease-[var(--ease-quiet)] group-hover:-translate-y-1">
                  {book.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={book.coverImage} width={cw} height={ch} alt="" loading="lazy" />
                  ) : (
                    <span className="block aspect-[2/3] bg-stone-soft" />
                  )}
                </span>
              </Link>
              <div className="lg:col-span-6 lg:col-start-7">
                <p className="kicker mb-5">{book.status === "Forthcoming" ? statusLabel("Forthcoming", locale) : u.feature}</p>
                <h2 id="featured-title" lang={lang} className="type-h1">
                  <Link href={bookHref} className="draw">{book.title}</Link>
                </h2>
                {book.subtitle && <p lang={lang} className="font-serif text-lead text-ink-2 mt-4 leading-snug">{book.subtitle}</p>}
                {locale === "en" && book.titleTranslation && <p className="meta mt-3">{book.titleTranslation}</p>}
                {abstract && <p className="text-ink-2 mt-6 max-w-[36em]">{opening(abstract)}</p>}
                <dl className="facts mt-8 max-w-[36em]">
                  <div>
                    <dt>{u.by}</dt>
                    <dd lang={lang}>{roman ?? author}</dd>
                  </div>
                  <div>
                    <dt>{locale === "en" ? "Type" : locale === "zh-Hant" ? "類型" : "类型"}</dt>
                    <dd>
                      {bookTypeLabel(book.bookType, locale)}
                      {book.volumeSlugs && book.volumeSlugs.length > 1 && <> · {volumeCountLabel(book.volumeSlugs.length, locale)}</>}
                    </dd>
                  </div>
                  {!!book.publicationYear && (
                    <div>
                      <dt>{locale === "en" ? "Year" : locale === "zh-Hant" ? "出版年份" : "出版年份"}</dt>
                      <dd>{book.publicationYear}</dd>
                    </div>
                  )}
                </dl>
                <Link href={bookHref} className="btn btn-primary mt-8">
                  {u.readMore}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── Published, forthcoming, open access ─────────────────────── */}
      {[
        { id: "published", title: u.published, books: published },
        { id: "forthcoming", title: u.forthcoming, books: forthcoming },
        { id: "open-access", title: u.openAccess, books: openAccess },
      ]
        .filter((sec) => sec.books.length > 0)
        .map((sec) => (
          <section key={sec.id} aria-labelledby={`home-${sec.id}`} className="section-sm">
            <Container>
              <SectionHead id={`home-${sec.id}`} title={sec.title} href={booksHref} linkLabel={u.seeAll} />
              <Shelf books={sec.books} locale={locale} />
            </Container>
          </section>
        ))}

      {/* ── Subjects ───────────────────────────────────────────────── */}
      {subjects.length > 0 && (
        <section aria-labelledby="home-subjects" className="section-sm">
          <Container>
            <SectionHead id="home-subjects" title={u.subjects} />
            <ul className="flex flex-wrap gap-2.5">
              {subjects.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`${booksHref}?subject=${encodeURIComponent(s.id)}`}
                    className="inline-flex items-center gap-2.5 min-h-[44px] px-4 rounded-full border border-line bg-surface font-sans text-ui text-ink hover:border-ink transition-colors"
                  >
                    {s.label}
                    <span className="text-meta text-ink-3 tabular-nums">{s.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* ── Series ─────────────────────────────────────────────────── */}
      <section aria-labelledby="home-series" className="section">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10">
            <div className="lg:col-span-5">
              <h2 id="home-series" className="type-h2">{u.seriesTitle}</h2>
              <p className="text-ink-2 mt-4 max-w-[34em]">{u.seriesLead}</p>
              <Photo name="reading-room-wwu" ratio="4 / 3" className="mt-8 max-lg:hidden" />
            </div>
            <div className="lg:col-span-7">
              <ol className="border-t border-line">
                {series.map((s, i) => (
                  <li key={s.id} className="border-b border-line">
                    <Link
                      href={localeHref(`/book-series/${s.id}`, locale)}
                      className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-x-4 py-5"
                    >
                      <span className="font-sans text-meta text-ink-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="block font-serif text-h4 text-ink"><span className="draw">{s.title[locale]}</span></span>
                        <span className="block mt-1 font-sans text-meta text-ink-3">{s.types.map((t) => seriesTypeLabel(t, locale)).join(" · ")}</span>
                      </span>
                      <ArrowRight size={16} aria-hidden="true" className="text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
                    </Link>
                  </li>
                ))}
              </ol>
              <Link href={localeHref("/book-series", locale)} className="btn btn-secondary mt-8">
                {u.seeSeries}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Process, on the ink band ───────────────────────────────── */}
      <section aria-labelledby="home-process" className="section band-ink">
        <Container>
          <SectionHead id="home-process" kicker={u.processKicker} title={u.processTitle} lead={u.processLead} href={`${localeHref("/for-authors", locale)}#review-process`} linkLabel={u.processLink} />
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {stages.map((st, i) => (
              <li key={st.title.en} className="rounded-[var(--radius-lg)] bg-footer-2 border border-footer-line overflow-hidden flex flex-col">
                <div className="p-6 lg:p-7 flex-1">
                  <span className="step-no">{i + 1}</span>
                  <h3 className="type-h3 mt-5">{st.title[locale]}</h3>
                  <ul className="mt-4 space-y-2 font-sans text-ui text-on-footer-2">
                    {st.steps.map((s) => (
                      <li key={s.en} className="flex gap-2.5">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-on-footer-2" />
                        {s[locale]}
                      </li>
                    ))}
                  </ul>
                </div>
                <Photo name={st.photo} ratio="16 / 10" className="!rounded-none" />
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── Authors and libraries ──────────────────────────────────── */}
      <section className="section">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { id: "home-authors", title: u.authors, body: u.authorsBody, href: localeHref("/for-authors", locale), link: u.guidelines, photo: "old-books" },
              { id: "home-libraries", title: u.libraries, body: u.librariesBody, href: localeHref("/distribution", locale), link: u.distribution, photo: "finland-shelves" },
            ].map((c) => (
              <Link key={c.id} href={c.href} className="card group overflow-hidden grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_40%]" aria-labelledby={c.id}>
                <div className="p-6 lg:p-8 flex flex-col">
                  <h2 id={c.id} className="type-h3">{c.title}</h2>
                  <p className="text-ink-2 mt-3 flex-1">{c.body}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-sans text-ui font-medium text-ink">
                    <span className="draw">{c.link}</span>
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
                <Photo name={c.photo} ratio="4 / 3" className="!rounded-none sm:h-full sm:!aspect-auto max-sm:order-first" />
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
