import Link from "next/link";
import { ArrowRight, Plus } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/Container";
import PageHeader, { Photo } from "@/components/PageHeader";
import { faq } from "@/data/faq";
import { localeHref, type Locale } from "@/lib/locale";

const copy = {
  en: { eyebrow: "Questions & answers", heading: "Questions authors and readers ask", lede: "Short answers on submitting, review, fees, copyright, open access and orders. Each answer links to the page it comes from.", source: "Details", more: "Not answered here? Write to the books editorial office.", contact: "Contact us" },
  "zh-Hant": { eyebrow: "常見問題", heading: "作者與讀者常問的問題", lede: "投稿、審稿、費用、版權、開放獲取及訂購的簡要回答；每條答案都附上出處頁面。", source: "詳見", more: "找不到答案？歡迎寫信給圖書編輯部。", contact: "聯絡我們" },
  "zh-Hans": { eyebrow: "常见问题", heading: "作者与读者常问的问题", lede: "投稿、审稿、费用、版权、开放获取及订购的简要回答；每条答案都附上出处页面。", source: "详见", more: "找不到答案？欢迎写信给图书编辑部。", contact: "联系我们" },
} as const;

export default function FaqPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.heading} lede={t.lede} aside={<Photo name="portugal-reading-room" ratio="4 / 3" priority />} />
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 pt-6 lg:pt-10">
          <nav aria-label={t.eyebrow} className="hidden lg:block lg:col-span-3">
            <ul className="sticky top-24 grid gap-1 p-5 rounded-[var(--radius-lg)] bg-surface border border-line-soft">
              {faq.map((g) => (
                <li key={g.id}>
                  <a href={`#${g.id}`} className="block py-1.5 font-sans text-ui text-ink-2 hover:text-ink">{g.title[locale]}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-9 grid gap-14 lg:gap-16 min-w-0">
            {faq.map((g) => (
              <section key={g.id} aria-labelledby={g.id}>
                <h2 id={g.id} className="type-h2 mb-6 scroll-mt-24">{g.title[locale]}</h2>
                <div className="grid gap-3">
                  {g.items.map((item) => (
                    <details key={item.id} id={item.id} className="faq-item group rounded-[var(--radius-lg)] bg-surface border border-line-soft scroll-mt-24">
                      <summary className="flex items-center justify-between gap-6 cursor-pointer list-none px-5 sm:px-6 py-5 font-serif text-h4 text-ink">
                        {item.q[locale]}
                        <Plus size={18} aria-hidden="true" className="shrink-0 text-ink-3 transition-transform duration-300 group-open:rotate-45" />
                      </summary>
                      <div className="px-5 sm:px-6 pb-6 -mt-1">
                        <p className="text-ink-2 max-w-[44em]">{item.a[locale]}</p>
                        <p className="mt-4 font-sans text-ui">
                          <span className="text-ink-3">{t.source} </span>
                          {item.source.href === "/news" || item.source.href === "/faq" ? (
                            <a href={`${localeHref(item.source.href, locale)}/`} className="link">{item.source.label[locale]}</a>
                          ) : (
                            <Link href={localeHref(item.source.href, locale)} className="link">{item.source.label[locale]}</Link>
                          )}
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
            <div className="rounded-[var(--radius-lg)] bg-stone-soft p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-ink">{t.more}</p>
              <Link href={localeHref("/contact", locale)} className="btn btn-primary shrink-0">
                {t.contact}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
