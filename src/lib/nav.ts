import type { Locale } from "@/lib/locale";

type L = Record<Locale, string>;

export interface NavItem {
  href: string;
  label: L;
  /** One line under the label in the header panel. */
  note?: L;
  /** Other routes that should mark this item as the current section. */
  match?: string[];
  /** Routes added after the first deploy must use a full navigation (see Nav). */
  hardNav?: boolean;
  /** Pages of this section, listed in a panel under the item. */
  children?: NavItem[];
}

// Three sections lead to the books; two open a panel, so that every page of
// the site can be reached from the header.
export const primaryNav: NavItem[] = [
  { href: "/books", label: { en: "Books", "zh-Hant": "書目", "zh-Hans": "书目" } },
  { href: "/book-series", label: { en: "Series", "zh-Hant": "書系", "zh-Hans": "书系" } },
  { href: "/authors", label: { en: "Authors", "zh-Hant": "作者", "zh-Hans": "作者" }, hardNav: true },
  {
    href: "/for-authors",
    label: { en: "Publish with us", "zh-Hant": "投稿出版", "zh-Hans": "投稿出版" },
    children: [
      {
        href: "/for-authors",
        label: { en: "Author guidelines", "zh-Hant": "作者投稿指南", "zh-Hans": "作者投稿指南" },
        note: { en: "Scope, documents and the review process", "zh-Hant": "收稿範圍、投稿材料與審稿流程", "zh-Hans": "收稿范围、投稿材料与审稿流程" },
      },
      {
        href: "/publishing-services",
        label: { en: "Services and fees", "zh-Hant": "出版服務與費用", "zh-Hans": "出版服务与费用" },
        note: { en: "Packages, printing and optional services", "zh-Hant": "出版方案、印刷及選用服務", "zh-Hans": "出版方案、印刷及可选服务" },
      },
      {
        href: "/faq",
        label: { en: "Questions and answers", "zh-Hant": "常見問題", "zh-Hans": "常见问题" },
        note: { en: "Short answers, each with its source page", "zh-Hant": "簡要回答，並附出處頁面", "zh-Hans": "简要回答，并附出处页面" },
        hardNav: true,
      },
    ],
  },
  {
    href: "/about",
    label: { en: "About", "zh-Hant": "關於我們", "zh-Hans": "关于我们" },
    children: [
      {
        href: "/about",
        label: { en: "About the imprint", "zh-Hant": "關於本出版品牌", "zh-Hans": "关于本出版品牌" },
        note: { en: "Mission, scope and publisher information", "zh-Hant": "出版宗旨、範圍與出版者資料", "zh-Hans": "出版宗旨、范围与出版者信息" },
      },
      {
        href: "/policies",
        label: { en: "Publishing policies", "zh-Hant": "出版政策", "zh-Hans": "出版政策" },
        note: { en: "Ethics, copyright, open access and AI use", "zh-Hant": "出版倫理、版權、開放獲取與人工智能", "zh-Hans": "出版伦理、版权、开放获取与人工智能" },
      },
      {
        href: "/distribution",
        label: { en: "Distribution and orders", "zh-Hant": "發行與訂購", "zh-Hans": "发行与订购" },
        note: { en: "For libraries, booksellers and readers", "zh-Hant": "圖書館、書商與讀者適用", "zh-Hans": "适用于图书馆、书商与读者" },
      },
      {
        href: "/news",
        label: { en: "News and notices", "zh-Hant": "新聞與公告", "zh-Hans": "新闻与公告" },
        note: { en: "Changes to services, fees and policies", "zh-Hant": "服務、費用與政策的變更", "zh-Hans": "服务、费用与政策的变更" },
        hardNav: true,
      },
      {
        href: "/contact",
        label: { en: "Contact", "zh-Hant": "聯絡我們", "zh-Hans": "联系我们" },
        note: { en: "Write to the Books Division", "zh-Hant": "寫信給圖書出版部", "zh-Hans": "写信给图书出版部" },
      },
    ],
  },
];

export function isActive(item: NavItem, path: string): boolean {
  const routes = [item.href, ...(item.match ?? []), ...(item.children ?? []).map((c) => c.href)];
  return routes.some((r) => path === r || path.startsWith(`${r}/`));
}
