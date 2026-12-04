"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getLocaleFromPathname, localeHref, type Locale } from "@/lib/locale";

type L = Record<Locale, string>;
type FooterLink = { href: string; label: L; external?: boolean; hardNav?: boolean };

const columns: { heading: L; links: FooterLink[] }[] = [
  {
    heading: { en: "Books", "zh-Hant": "書目", "zh-Hans": "书目" },
    links: [
      { href: "/books", label: { en: "Catalogue", "zh-Hant": "全部書目", "zh-Hans": "全部书目" } },
      { href: "/book-series", label: { en: "Book series", "zh-Hant": "書系", "zh-Hans": "书系" } },
      { href: "/authors", label: { en: "Authors & editors", "zh-Hant": "作者與主編", "zh-Hans": "作者与主编" }, hardNav: true },
      { href: "/distribution", label: { en: "Distribution", "zh-Hant": "發行資訊", "zh-Hans": "发行信息" } },
    ],
  },
  {
    heading: { en: "Publishing", "zh-Hant": "出版", "zh-Hans": "出版" },
    links: [
      { href: "/for-authors", label: { en: "For authors", "zh-Hant": "作者投稿", "zh-Hans": "作者投稿" } },
      { href: "/publishing-services", label: { en: "Publishing services & fees", "zh-Hant": "出版服務與費用", "zh-Hans": "出版服务与费用" } },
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
      { href: "/policies/plagiarism", label: { en: "Plagiarism and similarity", "zh-Hant": "抄襲與相似度檢查", "zh-Hans": "抄袭与相似度检查" } },
      { href: "/policies/authorship", label: { en: "Authorship", "zh-Hant": "作者署名", "zh-Hans": "作者署名" } },
    ],
  },
  {
    heading: { en: "Institution", "zh-Hant": "機構", "zh-Hans": "机构" },
    links: [
      { href: "/about", label: { en: "About the imprint", "zh-Hant": "關於本出版品牌", "zh-Hans": "关于本出版品牌" } },
      { href: "/contact", label: { en: "Contact", "zh-Hant": "聯絡我們", "zh-Hans": "联系我们" } },
      { href: "https://panorama-sg.com", label: { en: "Panorama Scholarly Group", "zh-Hant": "Panorama Scholarly Group", "zh-Hans": "Panorama Scholarly Group" }, external: true },
      { href: "https://posi.panorama-sg.com", label: { en: "POSI · scholarly index", "zh-Hant": "POSI · 學術索引", "zh-Hans": "POSI · 学术索引" }, external: true },
    ],
  },
];

const copy = {
  en: {
    statement: "The academic book publishing imprint of Panorama Scholarly Group Limited.",
    address: "Room 1508, 15/F, Office Tower Two, Grand Plaza, 625 Nathan Road, Mong Kok, Kowloon, Hong Kong",
    addressLabel: "Registered address",
    email: "Books Division",
    rights: "All rights reserved.",
    legal: "Panorama Scholarly Group Limited is the legal publisher of the Panorama Scholarly Books imprint and is responsible for publishing agreements, ISBN use and all publication under the imprint.",
  },
  "zh-Hant": {
    statement: "Panorama Scholarly Group Limited 旗下學術圖書出版品牌。",
    address: "香港九龍旺角彌敦道625號雅蘭中心辦公樓二期15樓1508室",
    addressLabel: "註冊地址",
    email: "圖書出版部",
    rights: "版權所有。",
    legal: "Panorama Scholarly Group Limited 為 Panorama Scholarly Books 品牌的法定出版者，負責出版協議之訂立、國際標準書號（ISBN）之使用及以該品牌出版之一切事宜。",
  },
  "zh-Hans": {
    statement: "Panorama Scholarly Group Limited 旗下学术图书出版品牌。",
    address: "香港九龙旺角弥敦道625号雅兰中心办公楼二期15楼1508室",
    addressLabel: "注册地址",
    email: "图书出版部",
    rights: "版权所有。",
    legal: "Panorama Scholarly Group Limited 为 Panorama Scholarly Books 品牌的法定出版者，负责出版协议的订立、国际标准书号（ISBN）的使用及以该品牌出版的一切事宜。",
  },
} as const;

const linkCls = "inline-flex items-center gap-1 py-1 font-sans text-ui text-on-footer hover:underline underline-offset-4 decoration-footer-accent";

export default function Footer() {
  const pathname = usePathname() || "/";
  const locale = getLocaleFromPathname(pathname);
  const t = copy[locale];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-footer text-on-footer mt-24 lg:mt-32">
      <div className="site-container pt-14 pb-10 lg:pt-20">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-x-8 gap-y-12">
          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/books-logo-light-trimmed.svg" alt="Panorama Scholarly Books" width={250} height={300} className="block w-[160px] h-auto -ml-4" />
            <p className="font-serif text-body text-on-footer-2 leading-relaxed max-w-[34ch] mt-3">{t.statement}</p>
            <dl className="mt-8 space-y-4 font-sans text-ui">
              <div>
                <dt className="text-meta text-on-footer-2">{t.email}</dt>
                <dd className="mt-1">
                  <a href="mailto:books@panorama-sg.com" className="hover:underline underline-offset-4 decoration-footer-accent">
                    books@panorama-sg.com
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-meta text-on-footer-2">{t.addressLabel}</dt>
                <dd className="mt-1 text-on-footer-2 leading-relaxed max-w-[36ch]">{t.address}</dd>
              </div>
            </dl>
          </div>

          {columns.map((col) => (
            <nav key={col.heading.en} aria-label={col.heading[locale]} className="lg:col-span-2">
              <p className="font-sans text-meta text-on-footer-2 mb-3">
                {col.heading[locale]}
              </p>
              <ul className="space-y-1">
                {col.links.map((link) => (
                  <li key={link.href + link.label.en}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
                        {link.label[locale]}
                      </a>
                    ) : link.hardNav ? (
                      <a href={`${localeHref(link.href, locale)}/`} className={linkCls}>
                        {link.label[locale]}
                      </a>
                    ) : (
                      <Link href={localeHref(link.href, locale)} className={linkCls}>
                        {link.label[locale]}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-16 pt-6 border-t border-footer-line flex flex-col md:flex-row md:items-start md:justify-between gap-3 font-sans text-caption text-on-footer-2">
          <p>
            &copy; {year} Panorama Scholarly Group Limited. {t.rights}
          </p>
          <p className="max-w-[70ch] md:text-right">{t.legal}</p>
        </div>
      </div>
    </footer>
  );
}
