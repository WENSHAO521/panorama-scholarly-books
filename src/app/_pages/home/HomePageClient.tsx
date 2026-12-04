import Link from "next/link";
import { catalogue, bookLangTag, nameRomanizations } from "@/data/books";
import { ArrowRight, Plus } from "@phosphor-icons/react/dist/ssr";
import BookTabs from "./BookTabs";
import { series, seriesTypeLabel } from "@/data/series";
import Container from "@/components/Container";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import { bookTypeLabel } from "@/lib/i18nLabels";
import { localeHref, pickLocale, type Locale } from "@/lib/locale";

type L = Record<Locale, string>;

const copy = {
  en: {
    kicker: "Academic book publishing, Hong Kong",
    onShelf: "Published and forthcoming",
    forthcoming: "Forthcoming",
    seriesRubric: "Book series",
    authorsRubric: "For authors",
    headline: ["Publish your scholarly", "monograph in Hong Kong"],
    lede: "An academic book imprint for the humanities, social sciences and emerging interdisciplinary fields.",
    browse: "Browse books",
    submit: "Submit a book proposal",
    latest: "Latest publication",
    pubHeading: "Recent publications",
    allBooks: "Full catalogue",
    viewBook: "View catalogue record",
    contents: "Table of contents (excerpt)",
    author: "Author",
    authoredBy: (a: string) => `by ${a}`,
    placeYear: "Place and year of publication",
    pages: (n: number) => `${n} pages`,
    faqHeading: "Five questions authors ask",
    faqBody: "Answers are taken from the published author guidelines and policies.",
    seriesHeading: "Which series fits your manuscript",
    seriesBody: "Every series is open for proposals, each with a defined scope and accepted book types.",
    seriesCol: "Series",
    typesCol: "Accepted book types",
    sendHeading: "Send your proposal to the books editorial office",
    sendBody: "Prepare the documents listed in the author guidelines, then submit by email.",
    guidelines: "Read the author guidelines",
  },
  "zh-Hant": {
    kicker: "學術圖書出版 · 香港",
    onShelf: "已出版及即將出版",
    forthcoming: "即將出版",
    seriesRubric: "書系",
    authorsRubric: "作者投稿",
    headline: ["在香港出版", "您的學術專著"],
    lede: "人文學科、社會科學及新興交叉學科的學術圖書出版品牌。",
    browse: "瀏覽書目",
    submit: "提交出版計劃書",
    latest: "最新出版",
    pubHeading: "近期出版",
    allBooks: "完整書目",
    viewBook: "查看書目詳情",
    contents: "目錄摘錄",
    author: "作者",
    authoredBy: (a: string) => `${a}著`,
    placeYear: "出版地與年份",
    pages: (n: number) => `${n} 頁`,
    faqHeading: "作者常問的五個問題",
    faqBody: "答案出自本社公布的投稿指南與出版政策。",
    seriesHeading: "您的書稿適合哪個書系",
    seriesBody: "各書系現正徵稿，均有明確的學科範圍與收錄圖書類型。",
    seriesCol: "書系",
    typesCol: "收錄類型",
    sendHeading: "把出版計劃書寄給圖書編輯部",
    sendBody: "請先按作者投稿指南準備材料，再以電郵提交。",
    guidelines: "閱讀作者投稿指南",
  },
  "zh-Hans": {
    kicker: "学术图书出版 · 香港",
    onShelf: "已出版及即将出版",
    forthcoming: "即将出版",
    seriesRubric: "书系",
    authorsRubric: "作者投稿",
    headline: ["在香港出版", "您的学术专著"],
    lede: "人文学科、社会科学及新兴交叉学科的学术图书出版品牌。",
    browse: "浏览书目",
    submit: "提交出版计划书",
    latest: "最新出版",
    pubHeading: "近期出版",
    allBooks: "完整书目",
    viewBook: "查看书目详情",
    contents: "目录摘录",
    author: "作者",
    authoredBy: (a: string) => `${a}著`,
    placeYear: "出版地与年份",
    pages: (n: number) => `${n} 页`,
    faqHeading: "作者常问的五个问题",
    faqBody: "答案出自本社公布的投稿指南与出版政策。",
    seriesHeading: "您的书稿适合哪个书系",
    seriesBody: "各书系现正征稿，均有明确的学科范围与收录图书类型。",
    seriesCol: "书系",
    typesCol: "收录类型",
    sendHeading: "把出版计划书寄给图书编辑部",
    sendBody: "请先按作者投稿指南准备材料，再以电邮提交。",
    guidelines: "阅读作者投稿指南",
  },
} as const;

// The questions authors ask before sending a proposal. Every answer restates
// the published guidelines and policies; nothing here adds a new commitment.
const questions: { q: L; a: L; href?: string; link?: L }[] = [
  {
    q: { en: "How are proposals assessed?", "zh-Hant": "書稿如何評審？", "zh-Hans": "书稿如何评审？" },
    a: {
      en: "On scholarly merit, originality, clarity of argument and relevance, through an initial and a second editorial review.",
      "zh-Hant": "依學術價值、原創性、論證嚴謹程度及學科相關性，經編輯初審及編輯複審。",
      "zh-Hans": "依据学术价值、原创性、论证严谨程度及学科相关性，经编辑初审及编辑复审。",
    },
    href: "/policies",
    link: { en: "Read the publishing policies", "zh-Hant": "閱讀出版政策", "zh-Hans": "阅读出版政策" },
  },
  {
    q: { en: "How soon will I hear back?", "zh-Hant": "多久會收到回覆？", "zh-Hans": "多久会收到回复？" },
    a: {
      en: "The editorial office normally issues an initial response within two to four weeks of receiving a proposal.",
      "zh-Hant": "提交出版計劃書後，編輯部一般於二至四週內作出初步回覆。",
      "zh-Hans": "提交出版计划书后，编辑部一般于二至四周内作出初步回复。",
    },
    href: "/for-authors#proposal-content",
    link: { en: "See what a proposal includes", "zh-Hant": "查看出版計劃書要求", "zh-Hans": "查看出版计划书要求" },
  },
  {
    q: { en: "Does every book receive an ISBN?", "zh-Hant": "每本書都有國際標準書號（ISBN）嗎？", "zh-Hans": "每本书都有国际标准书号（ISBN）吗？" },
    a: {
      en: "ISBNs are assigned only to works formally reviewed, accepted and published under a signed publishing agreement. They are never sold.",
      "zh-Hant": "書號僅分配予經正式審稿、錄用並依出版協議出版的著作。本社不出售書號。",
      "zh-Hans": "书号仅分配给经正式审稿、录用并依出版协议出版的著作。本社不出售书号。",
    },
  },
  {
    q: { en: "Can my book be open access?", "zh-Hant": "可以開放獲取嗎？", "zh-Hans": "可以开放获取吗？" },
    a: {
      en: "Yes, by agreement. Open access titles use a CC BY-NC-ND 4.0 licence by default.",
      "zh-Hant": "經協議可採用開放獲取方式出版，默認採用 CC BY-NC-ND 4.0 許可協議。",
      "zh-Hans": "经协议可采用开放获取方式出版，默认采用 CC BY-NC-ND 4.0 许可协议。",
    },
    href: "/policies/open-access",
    link: { en: "Read the open access policy", "zh-Hant": "閱讀開放獲取政策", "zh-Hans": "阅读开放获取政策" },
  },
  {
    q: { en: "How are publishing fees set?", "zh-Hant": "出版費用如何計算？", "zh-Hans": "出版费用如何计算？" },
    a: {
      en: "Each package's scope and fee is listed on the publishing services page. Current fees took effect on 1 August 2026.",
      "zh-Hant": "各方案的服務範圍與費用列於出版服務頁面，現行費用自2026年8月1日起生效。",
      "zh-Hans": "各方案的服务范围与费用列于出版服务页面，现行费用自2026年8月1日起生效。",
    },
    href: "/publishing-services",
    link: { en: "See publishing services and fees", "zh-Hant": "查看出版服務與費用", "zh-Hans": "查看出版服务与费用" },
  },
];

/** First sentence of an abstract, for the homepage record. */
function firstSentence(text: string): string {
  const m = text.match(/^.+?(?:。|\.(?=\s|$))/u);
  return m ? m[0] : text;
}

const ui = {
  en: {
    feature: "New publication",
    by: "By",
    readMore: "View this book",
    books: "Books",
    newTab: "Published",
    forthTab: "Forthcoming",
    allTab: "All titles",
    seeAll: "See all books",
    series: "Book series",
    seeSeries: "All series",
    seriesNote: "Open for proposals",
    paths: "Publishing with Panorama",
    pathsList: [
      { h: "Authors and editors", links: [["/for-authors", "Author guidelines"], ["/publishing-services", "Publishing services and fees"], ["/policies", "Publishing policies"]] },
      { h: "Libraries and institutions", links: [["/distribution", "Distribution"], ["/policies/open-access", "Open access policy"], ["/contact", "Contact the books division"]] },
      { h: "Readers", links: [["/books", "Browse the catalogue"], ["/book-series", "Book series"], ["/authors", "Authors and editors"]] },
    ],
    faq: "Questions authors ask",
    sendLead: "Ready to submit?",
  },
  "zh-Hant": {
    feature: "新書推介",
    by: "作者",
    readMore: "查看本書",
    books: "書目",
    newTab: "已出版",
    forthTab: "即將出版",
    allTab: "全部書目",
    seeAll: "瀏覽全部書目",
    series: "書系",
    seeSeries: "全部書系",
    seriesNote: "現正徵稿",
    paths: "與 Panorama 合作出版",
    pathsList: [
      { h: "作者及主編", links: [["/for-authors", "作者投稿指南"], ["/publishing-services", "出版服務與費用"], ["/policies", "出版政策"]] },
      { h: "圖書館及機構", links: [["/distribution", "發行資訊"], ["/policies/open-access", "開放獲取政策"], ["/contact", "聯絡圖書出版部"]] },
      { h: "讀者", links: [["/books", "瀏覽書目"], ["/book-series", "書系"], ["/authors", "作者與主編"]] },
    ],
    faq: "作者常問的問題",
    sendLead: "準備投稿",
  },
  "zh-Hans": {
    feature: "新书推介",
    by: "作者",
    readMore: "查看本书",
    books: "书目",
    newTab: "已出版",
    forthTab: "即将出版",
    allTab: "全部书目",
    seeAll: "浏览全部书目",
    series: "书系",
    seeSeries: "全部书系",
    seriesNote: "现正征稿",
    paths: "与 Panorama 合作出版",
    pathsList: [
      { h: "作者及主编", links: [["/for-authors", "作者投稿指南"], ["/publishing-services", "出版服务与费用"], ["/policies", "出版政策"]] },
      { h: "图书馆及机构", links: [["/distribution", "发行信息"], ["/policies/open-access", "开放获取政策"], ["/contact", "联系图书出版部"]] },
      { h: "读者", links: [["/books", "浏览书目"], ["/book-series", "书系"], ["/authors", "作者与主编"]] },
    ],
    faq: "作者常问的问题",
    sendLead: "准备投稿",
  },
} as const;

function SectionBar({ title, href, linkLabel, id }: { title: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="section-bar mb-8 lg:mb-10">
      <h2 id={id} className="type-h2">{title}</h2>
      {href && linkLabel && (
        <Link href={href} className="link font-sans font-medium text-ui shrink-0 inline-flex items-center gap-1.5">
          {linkLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function HomePageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const u = ui[locale];
  const books = catalogue;
  const book = books[0];
  const lang = book ? bookLangTag(book) : undefined;
  const [cw, ch] = book?.coverSize ?? [800, 1200];
  const list = locale === "en" ? ", " : "、";
  const author = book ? book.authors[0] ?? book.editors[0] ?? "" : "";
  const roman = locale === "en" ? nameRomanizations[author] : undefined;

  return (
    <>
      <AnnouncementBanner locale={locale} />

      {/* ── Featured title: the book first, as on the Chicago and Yale home pages ── */}
      {book && (
        <section className="border-b border-line">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 py-12 lg:py-16 items-center">
              <div className="lg:col-span-6 xl:col-span-6 order-2 lg:order-1 enter">
                <p className="rubric mb-4">{u.feature}</p>
                <h1 lang={lang} className="type-display">
                  <Link href={localeHref(`/books/${book.slug}`, locale)} className="hover:text-brand transition-colors">{book.title}</Link>
                </h1>
                {book.subtitle && <p lang={lang} className="font-serif text-lead lg:text-h4 text-ink-2 mt-4 leading-snug">{book.subtitle}</p>}
                {locale === "en" && book.titleTranslation && <p className="meta mt-3">{book.titleTranslation}</p>}
                <p className="font-sans text-ui text-ink mt-6">
                  <span className="text-ink-3">{u.by} </span>
                  <span lang={lang} className="font-medium">{roman ?? author}</span>
                  <span className="text-ink-3"> · {bookTypeLabel(book.bookType, locale)} · <span className="tabular-nums">{book.publicationYear}</span></span>
                </p>
                <p className="text-ink-2 mt-5 max-w-[36em]">{firstSentence(pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale))}</p>
                <div className="flex flex-col sm:flex-row gap-3 mt-8">
                  <Link href={localeHref(`/books/${book.slug}`, locale)} className="btn btn-primary btn-lg">{u.readMore}</Link>
                  <Link href={localeHref("/books", locale)} className="btn btn-secondary btn-lg">{u.seeAll}</Link>
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 enter-2">
                <Link
                  href={localeHref(`/books/${book.slug}`, locale)}
                  className="flex items-center justify-center bg-stone px-[12%] py-10 sm:py-14 lg:py-16"
                  aria-label={locale === "en" && book.titleTranslation ? book.titleTranslation : book.title}
                >
                  <span className="hero-cover block w-[min(340px,62vw)] lg:w-[min(380px,100%)]">
                    {book.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={book.coverImage} width={cw} height={ch} alt="" fetchPriority="high" />
                    ) : (
                      <span className="block aspect-[2/3] bg-brand" />
                    )}
                  </span>
                </Link>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── Books: tabs over a cover grid (Yale, Columbia) ───────────── */}
      <section className="pt-16 lg:pt-24">
        <Container>
          <SectionBar title={u.books} href={localeHref("/books", locale)} linkLabel={u.seeAll} />
          <BookTabs
            locale={locale}
            tabs={[
              { id: "all", label: u.allTab, books },
              { id: "published", label: u.newTab, books: books.filter((b) => b.status === "Published") },
              { id: "forthcoming", label: u.forthTab, books: books.filter((b) => b.status === "Forthcoming") },
            ]}
          />
        </Container>
      </section>

      {/* ── Series: an index of imprint lists (Brill) ─────────────────── */}
      <section className="pt-16 lg:pt-24">
        <Container>
          <SectionBar title={u.series} href={localeHref("/book-series", locale)} linkLabel={u.seeSeries} />
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line">
            {series.map((s, i) => (
              <li key={s.id} className="bg-paper">
                <Link href={`${localeHref("/book-series", locale)}#${s.id}`} className="group flex flex-col h-full p-6 hover:bg-stone-soft transition-colors">
                  <span className="font-sans text-meta text-ink-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-serif font-semibold text-lead leading-snug text-ink mt-3 group-hover:text-brand">{s.title[locale]}</span>
                  <span className="font-sans text-meta text-ink-3 mt-auto pt-6">
                    {s.types.map((ty, k) => (k > 0 && locale === "en" ? ty.toLowerCase() : seriesTypeLabel(ty, locale))).join(list)}
                  </span>
                </Link>
              </li>
            ))}
            <li className="bg-brand text-on-brand">
              <Link href={localeHref("/for-authors", locale)} className="flex flex-col h-full p-6 hover:bg-brand-deep transition-colors">
                <span className="font-sans text-meta text-on-brand-2">{u.seriesNote}</span>
                <span className="font-serif font-semibold text-lead leading-snug mt-3">{t.submit}</span>
                <ArrowRight size={20} aria-hidden="true" className="mt-auto pt-6 box-content" />
              </Link>
            </li>
          </ul>
        </Container>
      </section>

      {/* ── Routes by reader (De Gruyter Brill, OUP) ─────────────────── */}
      <section className="mt-16 lg:mt-24 bg-stone-soft border-y border-line py-14 lg:py-20">
        <Container>
          <h2 className="type-h2 mb-10">{u.paths}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {u.pathsList.map((col) => (
              <div key={col.h} className="border-t-[3px] border-ink pt-5">
                <h3 className="type-h3">{col.h}</h3>
                <ul className="mt-4">
                  {col.links.map(([href, label]) => (
                    <li key={href} className="border-b border-line">
                      <Link href={localeHref(href, locale)} className="group flex items-center justify-between gap-4 py-3.5 font-sans text-ui text-ink hover:text-brand transition-colors">
                        {label}
                        <ArrowRight size={16} aria-hidden="true" className="text-ink-3 group-hover:text-brand transition-colors" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Questions authors ask: an accordion ──────────────────────── */}
      <section className="pt-16 lg:pt-24">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8">
            <div className="lg:col-span-4">
              <div className="section-bar"><h2 className="type-h2">{u.faq}</h2></div>
              <p className="text-ink-2 mt-4 max-w-[28em]">{t.faqBody}</p>
            </div>
            <div className="lg:col-span-8 border-t border-ink">
              {questions.map((item, i) => (
                <details key={item.q.en} className="faq border-b border-line" open={i === 0}>
                  <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none">
                    <span className="font-serif font-semibold text-lead text-ink">{item.q[locale]}</span>
                    <Plus size={18} aria-hidden="true" className="faq-icon shrink-0 text-brand transition-transform" />
                  </summary>
                  <div className="pb-6 -mt-1 max-w-[40em]">
                    <p className="text-ink-2">{item.a[locale]}</p>
                    {item.href && item.link && (
                      <Link href={localeHref(item.href, locale)} className="link font-sans text-ui inline-block mt-3">{item.link[locale]}</Link>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ── Close: the one crimson band ─────────────────────────────── */}
      <section className="mt-16 lg:mt-24 -mb-24 lg:-mb-32 bg-brand text-on-brand">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 py-14 lg:py-20 items-end">
            <div className="lg:col-span-7">
              <p className="font-sans font-semibold text-meta text-on-brand-2 mb-3">{u.sendLead}</p>
              <h2 className="type-h2 !text-on-brand">{t.sendHeading}</h2>
              <p className="text-on-brand-2 mt-4 max-w-[36em]">{t.sendBody}</p>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-4 lg:items-end">
              <a href="mailto:books@panorama-sg.com" lang="en" className="font-serif font-semibold text-h4 sm:text-h3 underline decoration-1 underline-offset-[0.2em] decoration-on-brand-2 hover:decoration-on-brand break-all">books@panorama-sg.com</a>
              <Link href={localeHref("/for-authors", locale)} className="btn btn-lg bg-paper text-brand border-paper hover:bg-brand-tint">{t.guidelines}</Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
