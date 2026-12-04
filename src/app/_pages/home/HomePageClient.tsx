import Link from "next/link";
import { bookLangTag, getBookBySlug, getShelfBook, nameRomanizations, type Book } from "@/data/books";
import { publications } from "@/data/publications";
import { featuredPublications } from "@/data/featured";
import { getHomeSections } from "@/domain/publishing/selectors";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { series } from "@/data/series";
import Container from "@/components/Container";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import BookCard, { BookEntry, BookRow, volumeCountLabel } from "@/components/BookCard";
import { bookTypeLabel, statusLabel, subjectLabel } from "@/lib/i18nLabels";
import { localeHref, pickLocale, type Locale } from "@/lib/locale";

/*
 * Home page. The page is about the books: the editors' featured title
 * (src/data/featured.ts), then published and forthcoming titles in their own
 * sections, subjects and series to browse, and short sections for authors
 * and libraries that link to their full pages. Every section is derived from
 * the publication records and disappears when it has nothing to show; a
 * multi-volume work counts once.
 */

const ui = {
  en: {
    published: "Latest publications",
    forthcoming: "Forthcoming",
    openAccess: "Open access",
    subjects: "Browse by subject",
    viewBook: "About this book",
    feature: "New publication",
    by: "By",
    readMore: "About this book",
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
    published: "最新出版",
    forthcoming: "即將出版",
    openAccess: "開放獲取",
    subjects: "按學科瀏覽",
    viewBook: "關於本書",
    feature: "新書推介",
    by: "作者",
    readMore: "關於本書",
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
    published: "最新出版",
    forthcoming: "即将出版",
    openAccess: "开放获取",
    subjects: "按学科浏览",
    viewBook: "关于本书",
    feature: "新书推介",
    by: "作者",
    readMore: "关于本书",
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
function SectionHead({ id, title, href, linkLabel }: { id?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-t border-ink pt-5 mb-10 lg:mb-12">
      <h2 id={id} className="type-h3">{title}</h2>
      {href && linkLabel && (
        <Link href={href} className="link-arrow shrink-0">
          {linkLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

const SHELF_LIMIT = 8;

/**
 * A row of titles sized to how many there are: one gets a full catalogue
 * record, two or three share the width, four or more use the book grid.
 * Nothing is padded out to fill columns.
 */
function Shelf({ books, locale, moreLabel }: { books: Book[]; locale: Locale; moreLabel: string }) {
  const shown = books.slice(0, SHELF_LIMIT);
  if (shown.length === 1) return <BookEntry book={shown[0]} locale={locale} moreLabel={moreLabel} />;
  if (shown.length === 2)
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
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
  // A configured volume is featured as that volume; otherwise as the work.
  const book = feature ? (feature.volume ? getBookBySlug(feature.volume.slug) : undefined) ?? getShelfBook(feature.work.id) : undefined;
  const published = shelfOf(sections.published.map((w) => w.id));
  const forthcoming = shelfOf(sections.forthcoming.map((w) => w.id));
  const listed = new Set([...published.slice(0, SHELF_LIMIT), ...forthcoming.slice(0, SHELF_LIMIT)].map((b) => b.workId));
  const openAccess = shelfOf(sections.openAccess.map((w) => w.id).filter((id) => !listed.has(id)));

  // Subjects that at least one public work is filed under, with counts.
  const subjectCounts = new Map<string, number>();
  for (const w of [...sections.published, ...sections.forthcoming, ...(feature ? [feature.work] : [])])
    for (const id of w.subjectIds) subjectCounts.set(id, (subjectCounts.get(id) ?? 0) + 1);
  const subjects = publications.subjects
    .filter((s) => subjectCounts.has(s.id))
    .map((s) => ({ id: s.id, label: subjectLabel(s.label.en, locale), count: subjectCounts.get(s.id)! }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

  const lang = book ? bookLangTag(book) : undefined;
  const [cw, ch] = book?.coverSize ?? [800, 1200];
  const author = book ? book.authors[0] ?? book.editors[0] ?? "" : "";
  const roman = locale === "en" ? nameRomanizations[author] : undefined;
  const bookHref = book ? localeHref(`/books/${book.slug}`, locale) : "";
  const booksHref = localeHref("/books", locale);

  return (
    <>
      <AnnouncementBanner locale={locale} />

      {/* ── Featured title ─────────────────────────────────────────── */}
      {book && (
        <section aria-labelledby="featured-title">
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
                <p className="eyebrow mb-5">
                  {book.status === "Forthcoming" ? statusLabel("Forthcoming", locale) : u.feature}
                </p>
                <h1 id="featured-title" lang={lang} className="type-h1">
                  <Link href={bookHref} className="hover:underline decoration-1 underline-offset-[0.18em] decoration-line-strong">{book.title}</Link>
                </h1>
                {book.subtitle && <p lang={lang} className="font-serif text-lead text-ink-2 mt-4 leading-snug">{book.subtitle}</p>}
                {locale === "en" && book.titleTranslation && <p className="meta mt-3">{book.titleTranslation}</p>}
                <p className="font-sans text-ui text-ink mt-6">
                  <span className="text-ink-3">{u.by} </span>
                  <span lang={lang}>{roman ?? author}</span>
                  <span className="text-ink-3">
                    {" "}· {bookTypeLabel(book.bookType, locale)}
                    {book.volumeSlugs && book.volumeSlugs.length > 1 && <> · {volumeCountLabel(book.volumeSlugs.length, locale)}</>}
                    {!!book.publicationYear && <> · <span className="tabular-nums">{book.publicationYear}</span></>}
                  </span>
                </p>
                {pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale) && (
                  <p className="text-ink mt-6 max-w-[34em]">{firstSentence(pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale))}</p>
                )}
                <Link href={bookHref} className="link-arrow mt-7">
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
        .map((sec, i) => (
          <section key={sec.id} aria-labelledby={`home-${sec.id}`} className={i > 0 || !book ? "pt-20 lg:pt-28" : undefined}>
            <Container>
              <SectionHead id={`home-${sec.id}`} title={sec.title} href={booksHref} linkLabel={u.seeAll} />
              <Shelf books={sec.books} locale={locale} moreLabel={u.viewBook} />
            </Container>
          </section>
        ))}

      {/* ── Subjects ───────────────────────────────────────────────── */}
      {subjects.length > 0 && (
        <section aria-labelledby="home-subjects" className="pt-20 lg:pt-28">
          <Container>
            <SectionHead id="home-subjects" title={u.subjects} href={booksHref} linkLabel={u.seeAll} />
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
              {subjects.map((s) => (
                <li key={s.id} className="border-b border-line">
                  <Link
                    href={`${booksHref}?subject=${encodeURIComponent(s.id)}`}
                    className="flex items-baseline justify-between gap-4 py-3.5 font-serif text-ink hover:text-brand transition-colors"
                  >
                    <span>{s.label}</span>
                    <span className="font-sans text-meta text-ink-3 tabular-nums">{s.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* ── Series ─────────────────────────────────────────────────── */}
      <section aria-labelledby="home-series" className="pt-20 lg:pt-28">
        <Container>
          <SectionHead id="home-series" title={u.series} href={localeHref("/book-series", locale)} linkLabel={u.seeSeries} />
          <p className="text-ink-2 -mt-4 mb-6">{u.seriesNote}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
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
        </Container>
      </section>

      {/* ── Authors and libraries ──────────────────────────────────── */}
      <section className="pt-20 lg:pt-28">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-16">
            <div aria-labelledby="home-authors" role="region">
              <SectionHead id="home-authors" title={u.authors} />
              <p className="text-ink-2 -mt-4 max-w-[40em]">{u.authorsBody}</p>
              <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
                <li><Link href={localeHref("/for-authors", locale)} className="link font-sans text-ui">{u.guidelines}</Link></li>
                <li><Link href={localeHref("/policies", locale)} className="link font-sans text-ui">{u.policies}</Link></li>
              </ul>
            </div>
            <div aria-labelledby="home-libraries" role="region">
              <SectionHead id="home-libraries" title={u.libraries} />
              <p className="text-ink-2 -mt-4 max-w-[40em]">{u.librariesBody}</p>
              <p className="mt-5"><Link href={localeHref("/distribution", locale)} className="link font-sans text-ui">{u.distribution}</Link></p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
