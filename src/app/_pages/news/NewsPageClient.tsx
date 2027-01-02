import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { getAllAnnouncements } from "@/data/announcements";
import { pickLocale, type Locale } from "@/lib/locale";

const copy = {
  en: { eyebrow: "About", heading: "News and notices", lede: "Changes to services, fees and policies, announced here before they take effect.", effective: "Effective", why: "Why", transition: "Existing quotations", feed: "Follow by RSS", feedNote: "Add this address to any feed reader to receive new notices.", empty: "No notices yet." },
  "zh-Hant": { eyebrow: "關於我們", heading: "新聞與公告", lede: "出版服務、費用及政策的變更，均於生效前在此公布。", effective: "生效日期", why: "調整原因", transition: "過渡安排", feed: "以 RSS 訂閱", feedNote: "把這個網址加入任何 RSS 閱讀器，即可收到新公告。", empty: "暫無公告。" },
  "zh-Hans": { eyebrow: "关于我们", heading: "新闻与公告", lede: "出版服务、费用及政策的变更，均于生效前在此公布。", effective: "生效日期", why: "调整原因", transition: "过渡安排", feed: "以 RSS 订阅", feedNote: "把这个网址加入任何 RSS 阅读器，即可收到新公告。", empty: "暂无公告。" },
} as const;

export default function NewsPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const items = getAllAnnouncements();
  return (
    <>
      <PageHeader title={t.heading} lede={t.lede} photo="wolf-law-library" />
      <Container>
        {items.length === 0 && <p className="text-ink-2">{t.empty}</p>}
        <div className="records">
          {items.map((a) => {
            const reason = pickLocale(a.reason, a.reasonZh, a.reasonZhHans, locale);
            const transition = a.transition ? pickLocale(a.transition, a.transitionZh, a.transitionZhHans, locale) : undefined;
            return (
              <article key={a.id} id={a.id} aria-labelledby={`h-${a.id}`} className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-5 py-10 lg:py-14">
                <p className="lg:col-span-4">
                  <span className="meta block">{t.effective}</span>
                  <time dateTime={a.date} className="type-h2">{pickLocale(a.effectiveDate, a.effectiveDateZh, a.effectiveDateZhHans, locale)}</time>
                </p>
                <div className="lg:col-span-8">
                  <h2 id={`h-${a.id}`} className="type-h2">{pickLocale(a.title, a.titleZh, a.titleZhHans, locale)}</h2>
                  <dl className="mt-6 grid gap-6">
                    <div>
                      <dt className="meta">{t.why}</dt>
                      <dd className="prose-reading mt-1">{reason}</dd>
                    </div>
                    {transition && (
                      <div>
                        <dt className="meta">{t.transition}</dt>
                        <dd className="prose-reading mt-1">{transition}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </>
  );
}
