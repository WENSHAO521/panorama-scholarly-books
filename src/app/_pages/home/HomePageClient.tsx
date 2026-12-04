import Link from "next/link";
import { catalogue, bookCredit, bookLangTag, nameRomanizations, type Book } from "@/data/books";
import { series, seriesTypeLabel } from "@/data/series";
import Container from "@/components/Container";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import { bookTypeLabel, metadataFieldLabel } from "@/lib/i18nLabels";
import { localeHref, pickLocale, pickLocaleList, type Locale } from "@/lib/locale";

type L = Record<Locale, string>;

const languageNames: Record<string, L> = {
  English: { en: "English", "zh-Hant": "英文", "zh-Hans": "英文" },
  "Chinese (Simplified)": { en: "Chinese (Simplified)", "zh-Hant": "簡體中文", "zh-Hans": "简体中文" },
  "Chinese (Traditional)": { en: "Chinese (Traditional)", "zh-Hant": "繁體中文", "zh-Hans": "繁体中文" },
};

const formatNames: Record<string, L> = {
  Paperback: { en: "Paperback", "zh-Hant": "平裝", "zh-Hans": "平装" },
  Hardcover: { en: "Hardcover", "zh-Hant": "精裝", "zh-Hans": "精装" },
  "PDF eBook": { en: "PDF eBook", "zh-Hant": "PDF 電子書", "zh-Hans": "PDF 电子书" },
  EPUB: { en: "EPUB", "zh-Hant": "EPUB", "zh-Hans": "EPUB" },
};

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

const PLACES: Record<string, L> = {
  "Hong Kong": { en: "Hong Kong", "zh-Hant": "香港", "zh-Hans": "香港" },
};

/** The moment: the list itself, every real cover standing on one shelf at
    its true ratio. All covers share one height, so the ledge is one line. */
function Shelf({ books, locale }: { books: Book[]; locale: Locale }) {
  const t = copy[locale];
  const shelved = books.filter((b) => b.coverImage);
  if (shelved.length === 0) return null;
  return (
    <div className="shelf-wrap -mx-5 px-5 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
      <ul className="shelf-row">
        {shelved.map((b, i) => {
          const lang = bookLangTag(b);
          const [w, h] = b.coverSize ?? [800, 1200];
          const credit = bookCredit(b);
          return (
            <li key={b.slug} className="shelf-book" style={{ "--ratio": w / h } as React.CSSProperties}>
              <Link href={localeHref(`/books/${b.slug}`, locale)} className="group block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.coverImage}
                  width={w}
                  height={h}
                  alt=""
                  loading={i < 4 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                />
                <span className="block">
                  <span className="block meta">
                    {b.status === "Forthcoming" ? (
                      <span className="text-seal">{t.forthcoming}</span>
                    ) : (
                      bookTypeLabel(b.bookType, locale)
                    )}
                    <span className="tabular-nums"> · {b.publicationYear}</span>
                  </span>
                  <span lang={lang} className="block font-serif text-[18px] leading-snug text-ink mt-1.5 group-hover:underline underline-offset-4 decoration-1 decoration-line-strong">
                    {b.title}
                  </span>
                  <span lang={lang} className="block font-sans text-[14px] leading-snug text-ink-3 mt-1 line-clamp-2">{credit}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Section opening: the double rule, a cinnabar rubric, the heading. */
function SectionHead({ rubric, title, aside, id, lang }: { rubric: string; title: string; aside?: React.ReactNode; id?: string; lang?: string }) {
  return (
    <div className="mb-12 lg:mb-16">
      <span className="rule-ww" aria-hidden="true" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-4 pt-6 lg:pt-8 items-end">
        <div className="lg:col-span-7">
          <p className="rubric mb-3">{rubric}</p>
          <h2 id={id} lang={lang} className="type-section">{title}</h2>
        </div>
        {aside && <div className="lg:col-span-4 lg:col-start-9 text-ink-2">{aside}</div>}
      </div>
    </div>
  );
}

/** First sentence of an abstract, for the homepage record. */
function firstSentence(text: string): string {
  const m = text.match(/^.+?(?:。|\.(?=\s|$))/u);
  return m ? m[0] : text;
}

/** Signature detail: the catalogue record set like a colophon page. */
function Colophon({ book, locale }: { book: Book; locale: Locale }) {
  const t = copy[locale];
  const lang = bookLangTag(book);
  const author = book.authors[0] ?? book.editors[0] ?? "";
  const roman = nameRomanizations[author];
  const rows: [string, React.ReactNode][] = [
    [t.author, <><span lang={lang}>{author}</span>{roman && <span className="text-ink-3"> ({roman})</span>}</>],
    [metadataFieldLabel("Publisher", locale), book.publisher],
    [t.placeYear, `${PLACES[book.placeOfPublication]?.[locale] ?? book.placeOfPublication}, ${book.publicationYear}`],
    ...(book.isbn ? [["ISBN", book.isbn] as [string, React.ReactNode]] : []),
    ...(book.eisbn ? [[metadataFieldLabel("eISBN", locale), book.eisbn] as [string, React.ReactNode]] : []),
    ...(book.pages ? [[metadataFieldLabel("Pages", locale), t.pages(book.pages)] as [string, React.ReactNode]] : []),
    [metadataFieldLabel("Format", locale), book.format.map((f) => formatNames[f]?.[locale] ?? f).join(locale === "en" ? ", " : "、")],
    [metadataFieldLabel("Language", locale), languageNames[book.language]?.[locale] ?? book.language],
  ];
  return (
    <dl className="colophon">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HomePageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const books = catalogue;
  const book = books[0];
  const list = locale === "en" ? ", " : "、";
  const lang = book ? bookLangTag(book) : undefined;
  const [cw, ch] = book?.coverSize ?? [800, 1200];

  return (
    <>
      <AnnouncementBanner locale={locale} />

      {/* ── Opening: the imprint's line, then its list on one shelf ───── */}
      <section className="pt-8 lg:pt-12">
        <Container>
          <span className="rule-ww" aria-hidden="true" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-8 pt-8 lg:pt-12 enter">
            <div className="lg:col-span-8">
              <p className="rubric mb-5">{t.kicker}</p>
              <h1 className="type-hero">
                {t.headline[0]}
                {locale === "en" ? " " : <br />}
                {t.headline[1]}
              </h1>
            </div>
            <div className="lg:col-span-4 lg:self-end grid gap-6">
              <p className="lede">{t.lede}</p>
              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3">
                <Link href={localeHref("/for-authors", locale)} className="btn btn-primary btn-lg">{t.submit}</Link>
                <Link href={localeHref("/books", locale)} className="btn btn-secondary btn-lg">{t.browse}</Link>
              </div>
            </div>
          </div>

          <div className="mt-16 lg:mt-20 enter-2">
            <div className="flex items-baseline justify-between gap-6 mb-6">
              <p className="meta">{t.onShelf}</p>
              <Link href={localeHref("/books", locale)} className="link font-sans text-[15px]">{t.allBooks}</Link>
            </div>
            <Shelf books={books} locale={locale} />
          </div>
        </Container>
      </section>

      {/* ── Latest publication: cover, jacket copy and catalogue record ── */}
      {book && (
        <section id="latest" className="pt-24 lg:pt-36 scroll-mt-24">
          <Container>
            <SectionHead rubric={t.latest} title={book.title} lang={lang} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-12 -mt-4">
              <Link
                href={localeHref(`/books/${book.slug}`, locale)}
                className="hero-cover block w-[min(240px,60vw)] lg:w-auto lg:col-span-3"
                aria-label={locale === "en" && book.titleTranslation ? book.titleTranslation : book.title}
              >
                {book.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={book.coverImage} width={cw} height={ch} alt="" loading="lazy" />
                ) : (
                  <span className="block aspect-[2/3] bg-brand" />
                )}
              </Link>

              <div className="lg:col-span-5 grid gap-4 content-start">
                {book.subtitle && <p lang={lang} className="font-serif text-[clamp(1.25rem,1.1rem+0.4vw,1.5rem)] leading-[1.5] text-ink">{book.subtitle}</p>}
                {locale === "en" && book.titleTranslation && <p className="meta">{book.titleTranslation}</p>}
                <p className="text-ink-2 mt-2">{firstSentence(pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale))}</p>
                <Link href={localeHref(`/books/${book.slug}`, locale)} className="btn btn-secondary justify-self-start mt-4">{t.viewBook}</Link>
              </div>

              <aside className="lg:col-span-4">
                <Colophon book={book} locale={locale} />
              </aside>

              {book.tableOfContents.length > 1 && (
                <div className="lg:col-span-9 lg:col-start-4 grid gap-4 pt-2">
                  <h3 className="meta">{t.contents}</h3>
                  <ol className="border-t border-ink">
                    {pickLocaleList(book.tableOfContents, book.tableOfContentsZh, book.tableOfContentsZhHans, locale)
                      .slice(1, 7)
                      .map((c, i) => (
                        <li key={c} className="grid grid-cols-[2.5rem_1fr] gap-2 py-3 border-b border-line">
                          <span className="tabular-nums text-ink-3 font-sans text-[14px] pt-[3px]">{i + 1}</span>
                          <span className="font-serif text-[17px] leading-normal text-ink">{c}</span>
                        </li>
                      ))}
                  </ol>
                </div>
              )}
            </div>
          </Container>
        </section>
      )}

      {/* ── Series index ─────────────────────────────────────────────── */}
      <section className="pt-24 lg:pt-36">
        <Container>
          <SectionHead rubric={t.seriesRubric} title={t.seriesHeading} aside={<p>{t.seriesBody}</p>} />
          <table className="series-index w-full -mt-4">
            <thead>
              <tr>
                <th scope="col">{t.seriesCol}</th>
                <th scope="col">{t.typesCol}</th>
              </tr>
            </thead>
            <tbody>
              {series.map((s, i) => (
                <tr key={s.id}>
                  <td>
                    <span className="series-no">{String(i + 1).padStart(2, "0")}</span>
                    <Link href={`${localeHref("/book-series", locale)}#${s.id}`}>{s.title[locale]}</Link>
                  </td>
                  <td>
                    {s.types
                      .map((ty, k) => (k > 0 && locale === "en" ? ty.toLowerCase() : seriesTypeLabel(ty, locale)))
                      .join(list)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Container>
      </section>

      {/* ── Questions authors ask ────────────────────────────────────── */}
      <section className="pt-24 lg:pt-36">
        <Container>
          <SectionHead rubric={t.authorsRubric} title={t.faqHeading} aside={<p>{t.faqBody}</p>} />
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-12 -mt-4">
            {questions.map((item, i) => (
              <li key={item.q.en} className="grid gap-3 content-start py-8 border-t border-line">
                <span className="font-sans text-[14px] text-ink-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="type-question">{item.q[locale]}</h3>
                <p className="text-ink-2">{item.a[locale]}</p>
                {item.href && item.link && (
                  <Link href={localeHref(item.href, locale)} className="link justify-self-start font-sans text-[15px]">{item.link[locale]}</Link>
                )}
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── Close: send the proposal ─────────────────────────────────── */}
      <section className="mt-24 lg:mt-36">
        <Container>
          <div className="bg-stone px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8">
              <h2 className="lg:col-span-8 type-section">{t.sendHeading}</h2>
              <p className="lg:col-span-6 text-ink-2 mt-5">{t.sendBody}</p>
              <div className="lg:col-span-12 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-6 sm:gap-10 mt-12 pt-10 border-t border-ink">
                <a href="mailto:books@panorama-sg.com" className="send-mail" lang="en">books@panorama-sg.com</a>
                <Link href={localeHref("/for-authors", locale)} className="btn btn-primary btn-lg sm:ml-auto">{t.guidelines}</Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
