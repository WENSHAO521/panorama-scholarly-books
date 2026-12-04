import Link from "next/link";
import { catalogue, bookLangTag, nameRomanizations } from "@/data/books";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { series } from "@/data/series";
import Container from "@/components/Container";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import BookCard from "@/components/BookCard";
import { bookTypeLabel } from "@/lib/i18nLabels";
import { localeHref, pickLocale, type Locale } from "@/lib/locale";

/*
 * Home page, December 2026 ("small press"). The page is about the books:
 * a featured title, then every title on the list. Information for authors
 * and libraries is one quiet section at the end and lives in full on its
 * own pages, as on Fitzcarraldo, Verso and the university presses, where
 * submissions are a link rather than the subject of the home page.
 */

const ui = {
  en: {
    feature: "New publication",
    by: "By",
    readMore: "About this book",
    books: "New and forthcoming",
    seeAll: "Full catalogue",
    series: "Book series",
    seriesNote: "Seven series, each open for proposals.",
    seeSeries: "Scope of each series",
    authors: "For authors",
    authorsBody:
      "We publish peer-reviewed monographs, edited volumes and research reports in the humanities, social sciences and interdisciplinary fields. Proposals go to the books editorial office.",
    guidelines: "Author guidelines",
    policies: "Publishing policies",
    libraries: "For libraries",
    librariesBody: "Print and electronic editions, ISBNs, open access titles and how to order.",
    distribution: "Distribution",
  },
  "zh-Hant": {
    feature: "新書推介",
    by: "作者",
    readMore: "關於本書",
    books: "新書與即將出版",
    seeAll: "全部書目",
    series: "書系",
    seriesNote: "本社設七個書系，均接受投稿。",
    seeSeries: "各書系收錄範圍",
    authors: "作者投稿",
    authorsBody: "本社出版人文學科、社會科學及跨學科領域的學術專著、編著文集與研究報告，書稿均經審稿。出版計劃書請寄圖書編輯部。",
    guidelines: "作者投稿指南",
    policies: "出版政策",
    libraries: "圖書館及機構",
    librariesBody: "紙本與電子版本、書號、開放獲取書目及訂購方式。",
    distribution: "發行資訊",
  },
  "zh-Hans": {
    feature: "新书推介",
    by: "作者",
    readMore: "关于本书",
    books: "新书与即将出版",
    seeAll: "全部书目",
    series: "书系",
    seriesNote: "本社设七个书系，均接受投稿。",
    seeSeries: "各书系收录范围",
    authors: "作者投稿",
    authorsBody: "本社出版人文学科、社会科学及跨学科领域的学术专著、编著文集与研究报告，书稿均经审稿。出版计划书请寄图书编辑部。",
    guidelines: "作者投稿指南",
    policies: "出版政策",
    libraries: "图书馆及机构",
    librariesBody: "纸本与电子版本、书号、开放获取书目及订购方式。",
    distribution: "发行信息",
  },
} as const;

/** First sentence of an abstract, for the homepage record. */
function firstSentence(text: string): string {
  const m = text.match(/^.+?(?:。|\.(?=\s|$))/u);
  return m ? m[0] : text;
}

/** Section heading: a hairline in ink, the heading, an optional link. */
function SectionHead({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-t border-ink pt-5 mb-10 lg:mb-12">
      <h2 className="type-h3">{title}</h2>
      {href && linkLabel && (
        <Link href={href} className="link-arrow shrink-0">
          {linkLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function HomePageClient({ locale }: { locale: Locale }) {
  const u = ui[locale];
  const books = catalogue;
  const book = books[0];
  const lang = book ? bookLangTag(book) : undefined;
  const [cw, ch] = book?.coverSize ?? [800, 1200];
  const author = book ? book.authors[0] ?? book.editors[0] ?? "" : "";
  const roman = locale === "en" ? nameRomanizations[author] : undefined;
  const bookHref = book ? localeHref(`/books/${book.slug}`, locale) : "";

  return (
    <>
      <AnnouncementBanner locale={locale} />

      {/* ── Featured title ─────────────────────────────────────────── */}
      {book && (
        <section>
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 pt-10 pb-16 lg:pt-16 lg:pb-24 items-center">
              <div className="lg:col-span-5 lg:col-start-7 order-1 lg:order-2 enter-2">
                <Link
                  href={bookHref}
                  className="flex items-center justify-center bg-stone px-[14%] py-10 sm:py-12 lg:py-14"
                  aria-label={locale === "en" && book.titleTranslation ? book.titleTranslation : book.title}
                >
                  <span className="hero-cover block w-[min(260px,56vw)] lg:w-[min(280px,100%)]">
                    {book.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={book.coverImage} width={cw} height={ch} alt="" fetchPriority="high" />
                    ) : (
                      <span className="block aspect-[2/3] bg-stone" />
                    )}
                  </span>
                </Link>
              </div>
              <div className="lg:col-span-6 order-2 lg:order-1 enter">
                <p className="eyebrow mb-5">{u.feature}</p>
                <h1 lang={lang} className="type-h1">
                  <Link href={bookHref} className="hover:underline decoration-1 underline-offset-[0.18em] decoration-line-strong">{book.title}</Link>
                </h1>
                {book.subtitle && <p lang={lang} className="font-serif text-lead text-ink-2 mt-4 leading-snug">{book.subtitle}</p>}
                {locale === "en" && book.titleTranslation && <p className="meta mt-3">{book.titleTranslation}</p>}
                <p className="font-sans text-ui text-ink mt-6">
                  <span className="text-ink-3">{u.by} </span>
                  <span lang={lang}>{roman ?? author}</span>
                  <span className="text-ink-3"> · {bookTypeLabel(book.bookType, locale)}{book.publicationYear && <> · <span className="tabular-nums">{book.publicationYear}</span></>}</span>
                </p>
                <p className="text-ink mt-6 max-w-[34em]">{firstSentence(pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale))}</p>
                <Link href={bookHref} className="link-arrow mt-7">
                  {u.readMore}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── Every title on the list ────────────────────────────────── */}
      <section>
        <Container>
          <SectionHead title={u.books} href={localeHref("/books", locale)} linkLabel={u.seeAll} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 gap-y-12">
            {books.slice(0, 8).map((b) => (
              <BookCard key={b.slug} book={b} locale={locale} />
            ))}
          </div>
        </Container>
      </section>

      {/* ── Series, authors, libraries: one quiet section ──────────── */}
      <section className="pt-20 lg:pt-28">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-16">
            <div className="lg:col-span-7">
              <SectionHead title={u.series} />
              <p className="text-ink-2 -mt-4 mb-6">{u.seriesNote}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                {series.map((s) => (
                  <li key={s.id} className="border-b border-line">
                    <Link
                      href={`${localeHref("/book-series", locale)}#${s.id}`}
                      className="block py-3.5 font-serif text-ink hover:text-brand transition-colors"
                    >
                      {s.title[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={localeHref("/book-series", locale)} className="link-arrow mt-6">
                {u.seeSeries}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-4 lg:col-start-9 flex flex-col gap-14">
              <div>
                <SectionHead title={u.authors} />
                <p className="text-ink-2 -mt-4">{u.authorsBody}</p>
                <ul className="mt-5 flex flex-col gap-2">
                  <li><Link href={localeHref("/for-authors", locale)} className="link font-sans text-ui">{u.guidelines}</Link></li>
                  <li><Link href={localeHref("/policies", locale)} className="link font-sans text-ui">{u.policies}</Link></li>
                </ul>
              </div>
              <div>
                <SectionHead title={u.libraries} />
                <p className="text-ink-2 -mt-4">{u.librariesBody}</p>
                <p className="mt-5"><Link href={localeHref("/distribution", locale)} className="link font-sans text-ui">{u.distribution}</Link></p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
