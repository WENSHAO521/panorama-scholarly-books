import Link from "next/link";
import { ArrowRight, Plus } from "@phosphor-icons/react/dist/ssr";
import SectionNav, { DocLayout, DocSection } from "@/components/SectionNav";
import PageHeader from "@/components/PageHeader";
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
      <PageHeader title={t.heading} lede={t.lede} />
      <DocLayout
        nav={
          <SectionNav label={t.eyebrow} items={faq.map((g) => ({ id: g.id, label: g.title[locale] }))}>
            <p className="meta mb-3">{t.more}</p>
            <Link href={localeHref("/contact", locale)} className="btn btn-secondary btn-sm">{t.contact}</Link>
          </SectionNav>
        }
      >
        {faq.map((g) => (
          <DocSection key={g.id} id={g.id} title={g.title[locale]}>
            <div className="records">
              {g.items.map((item) => (
                <details key={item.id} id={item.id} className="fold">
                  <summary className="flex items-start justify-between gap-6 py-5 text-lead font-medium">
                    {item.q[locale]}
                    <Plus size={18} aria-hidden="true" className="fold-mark shrink-0 mt-1.5 text-ink-3" />
                  </summary>
                  <div className="pb-7 pr-8">
                    <p className="prose-reading">{item.a[locale]}</p>
                    <p className="text-ui mt-3">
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
          </DocSection>
        ))}
        <div className="panel p-6 flex flex-col items-start gap-4 lg:hidden">
          <p>{t.more}</p>
          <Link href={localeHref("/contact", locale)} className="btn btn-primary">{t.contact}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </DocLayout>
    </>
  );
}
