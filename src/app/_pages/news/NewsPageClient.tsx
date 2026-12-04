import { RssSimple } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/Container";
import PageHeader, { Photo } from "@/components/PageHeader";
import { getAllAnnouncements } from "@/data/announcements";
import { pickLocale, type Locale } from "@/lib/locale";

const copy = {
  en: { eyebrow: "News & notices", heading: "News and notices", lede: "Changes to services, fees and policies, announced here before they take effect.", effective: "Effective", why: "Why", transition: "Existing quotations", feed: "Follow by RSS", feedNote: "Add this address to any feed reader to receive new notices.", empty: "No notices yet." },
  "zh-Hant": { eyebrow: "新聞與公告", heading: "新聞與公告", lede: "出版服務、費用及政策的變更，均於生效前在此公布。", effective: "生效日期", why: "調整原因", transition: "過渡安排", feed: "以 RSS 訂閱", feedNote: "把這個網址加入任何 RSS 閱讀器，即可收到新公告。", empty: "暫無公告。" },
  "zh-Hans": { eyebrow: "新闻与公告", heading: "新闻与公告", lede: "出版服务、费用及政策的变更，均于生效前在此公布。", effective: "生效日期", why: "调整原因", transition: "过渡安排", feed: "以 RSS 订阅", feedNote: "把这个网址加入任何 RSS 阅读器，即可收到新公告。", empty: "暂无公告。" },
} as const;

export default function NewsPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const items = getAllAnnouncements();
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.heading} lede={t.lede} aside={<Photo name="nbu-reading-room" ratio="4 / 3" priority />} />
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 pt-6 lg:pt-10">
          <div className="lg:col-span-8 grid gap-5 content-start">
            {items.length === 0 && <p className="text-ink-2">{t.empty}</p>}
            {items.map((a) => {
              const reason = pickLocale(a.reason, a.reasonZh, a.reasonZhHans, locale);
              const transition = a.transition ? pickLocale(a.transition, a.transitionZh, a.transitionZhHans, locale) : undefined;
              return (
                <article key={a.id} id={a.id} className="card p-6 sm:p-8 scroll-mt-24" aria-labelledby={`h-${a.id}`}>
                  <p className="kicker">
                    <time dateTime={a.date}>{pickLocale(a.effectiveDate, a.effectiveDateZh, a.effectiveDateZhHans, locale)}</time>
                  </p>
                  <h2 id={`h-${a.id}`} className="type-h2 mt-4">{pickLocale(a.title, a.titleZh, a.titleZhHans, locale)}</h2>
                  <dl className="mt-6 grid gap-5">
                    <div>
                      <dt className="meta">{t.why}</dt>
                      <dd className="text-ink-2 mt-1 max-w-[44em]">{reason}</dd>
                    </div>
                    {transition && (
                      <div>
                        <dt className="meta">{t.transition}</dt>
                        <dd className="text-ink-2 mt-1 max-w-[44em]">{transition}</dd>
                      </div>
                    )}
                  </dl>
                </article>
              );
            })}
          </div>
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 rounded-[var(--radius-lg)] bg-stone-soft p-6">
              <p className="font-sans font-medium text-ui text-ink inline-flex items-center gap-2">
                <RssSimple size={18} aria-hidden="true" />
                {t.feed}
              </p>
              <p className="meta mt-2">{t.feedNote}</p>
              <a href="/news/feed.xml" className="link font-sans text-ui mt-3 inline-block break-all">https://books.panorama-sg.com/news/feed.xml</a>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
