"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { getLocaleFromPathname, localeHref, stripLocalePrefix, type Locale } from "@/lib/locale";
import { series } from "@/data/series";
import { LogoLockup } from "@/components/Logo";
import { Photo } from "@/components/PageHeader";
import RssIcon from "@/components/RssIcon";
import SocialIcon from "@/components/SocialIcon";
import { socialAccounts } from "@/data/social";

type L = Record<Locale, string>;
type FooterLink = { href: string; label: L; external?: boolean; hardNav?: boolean };

const columns: { heading: L; links: FooterLink[] }[] = [
  {
    heading: { en: "Books", "zh-Hant": "書目", "zh-Hans": "书目" },
    links: [
      { href: "/books", label: { en: "Catalogue", "zh-Hant": "全部書目", "zh-Hans": "全部书目" } },
      { href: "/book-series", label: { en: "Book series", "zh-Hant": "書系", "zh-Hans": "书系" } },
      { href: "/authors", label: { en: "Authors & editors", "zh-Hant": "作者與主編", "zh-Hans": "作者与主编" }, hardNav: true },
      { href: "/distribution", label: { en: "Distribution & orders", "zh-Hant": "發行與訂購", "zh-Hans": "发行与订购" } },
    ],
  },
  {
    heading: { en: "Publishing with us", "zh-Hant": "出版", "zh-Hans": "出版" },
    links: [
      { href: "/for-authors", label: { en: "For authors", "zh-Hant": "作者投稿", "zh-Hans": "作者投稿" } },
      { href: "/publishing-services", label: { en: "Services & fees", "zh-Hant": "出版服務與費用", "zh-Hans": "出版服务与费用" } },
      { href: "/faq", label: { en: "Questions & answers", "zh-Hant": "常見問題", "zh-Hans": "常见问题" }, hardNav: true },
      { href: "/contact", label: { en: "Enquiries", "zh-Hant": "出版諮詢", "zh-Hans": "出版咨询" } },
    ],
  },
  {
    heading: { en: "Policies", "zh-Hant": "出版政策", "zh-Hans": "出版政策" },
    links: [
      { href: "/policies/publishing-ethics", label: { en: "Publishing ethics", "zh-Hant": "出版倫理", "zh-Hans": "出版伦理" } },
      { href: "/policies/copyright", label: { en: "Copyright & licensing", "zh-Hant": "版權與授權", "zh-Hans": "版权与授权" } },
      { href: "/policies/open-access", label: { en: "Open access", "zh-Hant": "開放獲取", "zh-Hans": "开放获取" } },
      { href: "/policies/ai-use-policy", label: { en: "AI use", "zh-Hant": "人工智能使用", "zh-Hans": "人工智能使用" } },
      { href: "/policies/plagiarism", label: { en: "Plagiarism & similarity", "zh-Hant": "抄襲與相似度檢查", "zh-Hans": "抄袭与相似度检查" } },
      { href: "/policies/authorship", label: { en: "Authorship", "zh-Hant": "作者署名", "zh-Hans": "作者署名" } },
    ],
  },
  {
    heading: { en: "Institution", "zh-Hant": "機構", "zh-Hans": "机构" },
    links: [
      { href: "/about", label: { en: "About the imprint", "zh-Hant": "關於本出版品牌", "zh-Hans": "关于本出版品牌" } },
      { href: "/news", label: { en: "News & notices", "zh-Hant": "新聞與公告", "zh-Hans": "新闻与公告" }, hardNav: true },
      { href: "/contact", label: { en: "Contact", "zh-Hant": "聯絡我們", "zh-Hans": "联系我们" } },
      { href: "https://panorama-sg.com", label: { en: "Panorama Scholarly Group", "zh-Hant": "Panorama Scholarly Group", "zh-Hans": "Panorama Scholarly Group" }, external: true },
      { href: "https://posi.panorama-sg.com", label: { en: "POSI · scholarly index", "zh-Hant": "POSI · 學術索引", "zh-Hans": "POSI · 学术索引" }, external: true },
    ],
  },
];

const copy = {
  en: {
    closeTitle: "Have a book in progress? Send us the proposal.",
    closeLead: "Monographs, edited volumes and research reports in the humanities and social sciences. Initial editorial screening normally takes two to four weeks.",
    guidelines: "Author guidelines",
    write: "Write to the editors",
    statement: "The academic book publishing imprint of Panorama Scholarly Group Limited.",
    address: ["Room 1508, 15/F, Office Tower Two, Grand Plaza, 625 Nathan Road, Mong Kok, Kowloon, Hong Kong"],
    addressLabel: "Registered address",
    email: "Books editorial office",
    seriesHeading: "Series",
    rights: "All rights reserved.",
    publisher: "legal publisher of Panorama Scholarly Books",
    top: "Back to top",
    rss: "RSS feed of new titles",
  },
  "zh-Hant": {
    closeTitle: "正在撰寫書稿？歡迎寄來出版計劃書。",
    closeLead: "本社出版人文學科與社會科學的學術專著、編著文集及研究報告。編輯部初審一般需時二至四週。",
    guidelines: "作者投稿指南",
    write: "寫信給編輯部",
    statement: "Panorama Scholarly Group Limited 旗下學術圖書出版品牌。",
    address: ["香港九龍旺角", "彌敦道625號", "雅蘭中心辦公樓二期", "15樓1508室"],
    addressLabel: "註冊地址",
    email: "圖書編輯部",
    seriesHeading: "書系",
    rights: "版權所有。",
    publisher: "（本品牌法定出版者）",
    top: "回到頁首",
    rss: "新書 RSS 訂閱",
  },
  "zh-Hans": {
    closeTitle: "正在撰写书稿？欢迎寄来出版计划书。",
    closeLead: "本社出版人文学科与社会科学的学术专著、编著文集及研究报告。编辑部初审一般需时二至四周。",
    guidelines: "作者投稿指南",
    write: "写信给编辑部",
    statement: "Panorama Scholarly Group Limited 旗下学术图书出版品牌。",
    address: ["香港九龙旺角", "弥敦道625号", "雅兰中心办公楼二期", "15楼1508室"],
    addressLabel: "注册地址",
    email: "图书编辑部",
    seriesHeading: "书系",
    rights: "版权所有。",
    publisher: "（本品牌法定出版者）",
    top: "回到页首",
    rss: "新书 RSS 订阅",
  },
} as const;

const linkCls = "inline-block py-1 text-ui text-ink-2 hover:text-ink";

/** Pages that already end on the proposal call do not repeat it. */
const NO_CLOSE = ["/for-authors", "/contact", "/publishing-services"];

function FooterAnchor({ link, locale }: { link: FooterLink; locale: Locale }) {
  const label = <span className="draw">{link.label[locale]}</span>;
  if (link.external) return <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkCls}>{label}</a>;
  if (link.hardNav) return <a href={`${localeHref(link.href, locale)}/`} className={linkCls}>{label}</a>;
  return <Link href={localeHref(link.href, locale)} className={linkCls}>{label}</Link>;
}

export default function Footer() {
  const pathname = usePathname() || "/";
  const locale = getLocaleFromPathname(pathname);
  const path = stripLocalePrefix(pathname).replace(/\/$/, "") || "/";
  const t = copy[locale];
  const year = new Date().getFullYear();
  const showClose = !NO_CLOSE.some((r) => path === r || path.startsWith(`${r}/`));

  return (
    <footer className="mt-[clamp(4.5rem,3rem+6vw,8.5rem)]">
      {showClose && (
        <div className="px-3">
          <div className="cloth on-cloth mx-auto max-w-[1520px] grid grid-cols-1 lg:grid-cols-2" style={{ "--cloth": "var(--color-night)" } as CSSProperties}>
            <div className="px-6 py-14 sm:px-12 lg:py-24 lg:pl-[clamp(3rem,calc((100vw-1240px)/2-12px),140px)] lg:pr-12 self-center">
              <p className="type-h1 max-w-[14em]">{t.closeTitle.split(/(?<=[?？])/).map((s) => <span key={s} className="inline-block whitespace-pre-wrap">{s}</span>)}</p>
              <p className="mt-5 text-on-night-2 max-w-[36em]">{t.closeLead}</p>
              <div className="flex flex-wrap gap-3 mt-9">
                <Link href={localeHref("/for-authors", locale)} className="btn btn-primary">
                  {t.guidelines}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <a href="mailto:books@panorama-sg.com" className="btn btn-secondary">
                  <EnvelopeSimple size={16} aria-hidden="true" />
                  <span>{t.write}</span>
                </a>
              </div>
            </div>
            <Photo name="books-lamps" className="!rounded-none min-h-[240px] h-full max-lg:aspect-[3/2] lg:max-h-[30rem]" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </div>
      )}

      <div className="site-container pt-16 lg:pt-20 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-12">
          <div className="lg:col-span-4">
            <LogoLockup size="lg" locale={locale} />
            <p className="text-ui text-ink-2 max-w-[32ch] mt-6 keep-words">{t.statement}</p>
            <dl className="mt-6 space-y-4 text-ui">
              <div>
                <dt className="meta">{t.email}</dt>
                <dd className="mt-0.5"><a href="mailto:books@panorama-sg.com" className="draw text-ink">books@panorama-sg.com</a></dd>
              </div>
              <div>
                <dt className="meta">{t.addressLabel}</dt>
                <dd className="mt-0.5 text-ink-2 max-w-[34ch] keep-words">
                  {/* Address parts mark where a Chinese address may wrap. */}
                  {t.address.map((part, i) => (
                    <span key={part}>
                      {i > 0 && <wbr />}
                      {part}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
              {columns.map((col) => (
                <nav key={col.heading.en} aria-label={col.heading[locale]}>
                  <p className="text-ui font-medium text-ink mb-2">{col.heading[locale]}</p>
                  <ul>
                    {col.links.map((link) => (
                      <li key={link.href + link.label.en} className="leading-snug">
                        <FooterAnchor link={link} locale={locale} />
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
            <nav aria-label={t.seriesHeading} className="mt-10 pt-6 border-t border-line">
              <p className="text-ui font-medium text-ink mb-2">{t.seriesHeading}</p>
              <ul className="grid sm:grid-cols-2 gap-x-6">
                {series.map((s) => (
                  <li key={s.id} className="leading-snug keep-words">
                    <FooterAnchor link={{ href: `/book-series/${s.id}`, label: s.title }} locale={locale} />
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-14 pt-4 border-t border-line flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-caption text-ink-3">
          <p className="keep-words">
            &copy; {year} Panorama Scholarly Group Limited{locale === "en" ? `, ${t.publisher}. ` : `${t.publisher}。`}{t.rights}</p>
          <div className="flex items-center gap-1 -ml-3 lg:ml-0">
            <a href="/feed.xml" type="application/rss+xml" title={t.rss} aria-label={t.rss} className="btn-icon">
              <RssIcon size={20} />
            </a>
            {socialAccounts.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" title={s.label[locale]} aria-label={s.label[locale]} className="btn-icon">
                <SocialIcon id={s.id} size={20} />
              </a>
            ))}
            <a href="#main" className="btn-icon" title={t.top} aria-label={t.top}>
              <ArrowUp size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
