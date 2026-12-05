"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { getLocaleFromPathname, localeHref, stripLocalePrefix, type Locale } from "@/lib/locale";
import { series } from "@/data/series";
import RssIcon from "@/components/RssIcon";
import SocialIcon from "@/components/SocialIcon";
import { socialAccounts } from "@/data/social";

type L = Record<Locale, string>;
type FooterLink = { href: string; label: L; external?: boolean; hardNav?: boolean; rss?: boolean };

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
    closeKicker: "Book proposals",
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
    closeKicker: "出版計劃書",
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
    closeKicker: "出版计划书",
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

const linkCls = "draw inline py-1 font-sans text-ui text-on-footer/90 hover:text-on-footer";

/** Pages that already end on the proposal call do not repeat it. */
const NO_CLOSE = ["/for-authors", "/contact", "/publishing-services"];

function FooterAnchor({ link, locale }: { link: FooterLink; locale: Locale }) {
  if (link.external) {
    const internal = link.href.startsWith("/");
    return (
      <a href={link.href} {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={link.rss ? linkCls.replace("draw inline", "inline-flex items-center gap-2") : linkCls} {...(link.rss ? { type: "application/rss+xml" } : {})}>
        {link.rss && <RssIcon size={14} />}
        {link.label[locale]}
        {link.rss && <span className="sr-only"> (RSS)</span>}
      </a>
    );
  }
  if (link.hardNav)
    return (
      <a href={`${localeHref(link.href, locale)}/`} className={linkCls}>
        {link.label[locale]}
      </a>
    );
  return (
    <Link href={localeHref(link.href, locale)} className={linkCls}>
      {link.label[locale]}
    </Link>
  );
}

export default function Footer() {
  const pathname = usePathname() || "/";
  const locale = getLocaleFromPathname(pathname);
  const path = stripLocalePrefix(pathname).replace(/\/$/, "") || "/";
  const t = copy[locale];
  const year = new Date().getFullYear();
  const showClose = !NO_CLOSE.some((r) => path === r || path.startsWith(`${r}/`));

  return (
    <footer className="band-ink mt-[clamp(4rem,2.5rem+6vw,8rem)]">
      {showClose && (
        <div className="site-container">
          <div className="pt-16 pb-14 lg:pt-24 lg:pb-20 border-b border-footer-line grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 items-end">
            <div className="lg:col-span-8">
              <p className="kicker mb-5">{t.closeKicker}</p>
              <p className="type-h1 max-w-[18em]">{t.closeTitle}</p>
              <p className="mt-5 text-on-footer-2 max-w-[40em]">{t.closeLead}</p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link href={localeHref("/for-authors", locale)} className="btn btn-primary">
                {t.guidelines}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href="mailto:books@panorama-sg.com" className="btn btn-secondary">
                <EnvelopeSimple size={16} aria-hidden="true" />
                {t.write}
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="site-container pt-14 pb-10 lg:pt-20">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-[14rem_repeat(5,auto)] gap-x-8 gap-y-12">
          <div className="col-span-2 md:col-span-3 xl:col-span-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/books-logo-light-trimmed.svg" alt="Panorama Scholarly Books" width={250} height={300} className="block w-[76px] h-auto -ml-1.5" />
            <p className="font-sans text-ui text-on-footer-2 leading-relaxed max-w-[30ch] mt-4 keep-words">{t.statement}</p>
            <dl className="mt-7 space-y-4 font-sans text-ui">
              <div>
                <dt className="text-meta text-on-footer-2">{t.email}</dt>
                <dd className="mt-1">
                  <a href="mailto:books@panorama-sg.com" className="draw text-on-footer">books@panorama-sg.com</a>
                </dd>
              </div>
              <div>
                <dt className="text-meta text-on-footer-2">{t.addressLabel}</dt>
                <dd className="mt-1 text-on-footer-2 leading-relaxed max-w-[34ch] keep-words">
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

          {columns.slice(0, 1).map((col) => (
            <FooterColumn key={col.heading.en} col={col} locale={locale} />
          ))}

          <nav aria-label={t.seriesHeading}>
            <p className="font-sans text-meta text-on-footer-2 mb-3">{t.seriesHeading}</p>
            <ul className="space-y-1.5">
              {series.map((s) => (
                <li key={s.id} className="leading-snug keep-words">
                  <Link href={localeHref(`/book-series/${s.id}`, locale)} className={linkCls}>
                    {s.title[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {columns.slice(1).map((col) => (
            <FooterColumn key={col.heading.en} col={col} locale={locale} />
          ))}
        </div>

        <div className="mt-16 pt-6 border-t border-footer-line flex flex-col lg:flex-row lg:items-center justify-between gap-5 font-sans text-caption text-on-footer-2">
          <p className="keep-words">
            &copy; {year} Panorama Scholarly Group Limited{locale === "en" ? `, ${t.publisher}. ` : `${t.publisher}。`}{t.rights}</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1">
            <a href="/feed.xml" type="application/rss+xml" title={t.rss} aria-label={t.rss} className="inline-flex items-center justify-center w-11 h-11 rounded-md transition-transform hover:-translate-y-0.5">
              <RssIcon size={20} />
            </a>
            {socialAccounts.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" title={s.label[locale]} aria-label={s.label[locale]} className="inline-flex items-center justify-center w-11 h-11 rounded-md transition-transform hover:-translate-y-0.5">
                <SocialIcon id={s.id} size={20} />
              </a>
            ))}
            </div>
            <a href="#main" className="inline-flex items-center gap-1.5 min-h-[44px] px-2 hover:text-on-footer">
              <ArrowUp size={14} aria-hidden="true" />
              {t.top}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ col, locale }: { col: { heading: L; links: FooterLink[] }; locale: Locale }) {
  return (
    <nav aria-label={col.heading[locale]}>
      <p className="font-sans text-meta text-on-footer-2 mb-3">{col.heading[locale]}</p>
      <ul className="space-y-1.5">
        {col.links.map((link) => (
          <li key={link.href + link.label.en} className="leading-snug">
            <FooterAnchor link={link} locale={locale} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
