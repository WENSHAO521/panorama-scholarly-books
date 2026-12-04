"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { List, MagnifyingGlass, X } from "@phosphor-icons/react/dist/ssr";
import { LogoMark } from "@/components/Logo";
import LanguageMenu from "@/components/LanguageMenu";
import SearchDialog from "@/components/SearchDialog";
import { getLocaleFromPathname, localeHref, stripLocalePrefix } from "@/lib/locale";
import { primaryNav, secondaryNav, isActive, type NavItem } from "@/lib/nav";

const copy = {
  en: { tagline: "Academic Book Publishing", search: "Search", menu: "Menu", close: "Close menu", skip: "Skip to content", more: "More" },
  "zh-Hant": { tagline: "學術圖書出版", search: "搜尋", menu: "選單", close: "關閉選單", skip: "跳至主要內容", more: "更多" },
  "zh-Hans": { tagline: "学术图书出版", search: "搜索", menu: "菜单", close: "关闭菜单", skip: "跳至主要内容", more: "更多" },
} as const;

// /authors is a route added after the first deploy; a client-side transition
// into it can 404 against a stale cached route manifest on this static host,
// so it uses a full navigation.
function NavLink({ item, href, className, children, current }: {
  item: NavItem;
  href: string;
  className: string;
  children: ReactNode;
  current: boolean;
}) {
  const props = { className, "aria-current": current ? ("page" as const) : undefined };
  return item.hardNav ? (
    <a href={`${href}/`} {...props}>{children}</a>
  ) : (
    <Link href={href} {...props}>{children}</Link>
  );
}

export default function Nav() {
  const pathname = usePathname() || "/";
  const locale = getLocaleFromPathname(pathname);
  const path = stripLocalePrefix(pathname).replace(/\/$/, "") || "/";
  const t = copy[locale];
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 4);
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close overlays on navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  // "/" opens search from anywhere except while typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  const cta = { en: "Submit a proposal", "zh-Hant": "提交出版計劃書", "zh-Hans": "提交出版计划书" }[locale];
  const searchHint = { en: "Search titles, authors, ISBN", "zh-Hant": "搜尋書名、作者、ISBN", "zh-Hans": "搜索书名、作者、ISBN" }[locale];
  const imprint = { en: "An imprint of Panorama Scholarly Group, Hong Kong", "zh-Hant": "全景學術集團旗下學術圖書出版品牌・香港", "zh-Hans": "全景学术集团旗下学术图书出版品牌・香港" }[locale];

  return (
    <>
      <a href="#main" className="skip-link">{t.skip}</a>
      <header className={`sticky top-0 xl:static z-40 bg-paper border-b ${scrolled || menuOpen ? "border-line-strong/50" : "border-line"} xl:border-line`}>
        {/* Utility bar: imprint line, secondary links and language, as on most press sites */}
        <div className="hidden xl:block bg-footer text-on-footer">
          <div className="site-container flex items-center justify-between h-9 font-sans text-meta">
            <p className="text-on-footer-2">{imprint}</p>
            <div className="flex items-center gap-6">
              <ul className="flex items-center gap-5">
                {secondaryNav.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} href={localeHref(item.href, locale)} current={isActive(item, path)} className="text-on-footer-2 hover:text-on-footer aria-[current=page]:text-on-footer transition-colors">
                      {item.label[locale]}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="on-dark-menu"><LanguageMenu /></div>
            </div>
          </div>
        </div>

        {/* Masthead: wordmark, a real search field, the one call to action */}
        <div className="site-container">
          <div className="flex items-center justify-between gap-8 h-16 xl:h-[92px]">
            <Link href={localeHref("/", locale)} className="flex items-center gap-3 shrink-0 rounded-sm" aria-label="Panorama Scholarly Books — Home">
              <LogoMark height={30} className="xl:hidden" />
              <LogoMark height={44} className="hidden xl:block" />
              <span className="grid">
                <span className="font-serif font-semibold text-lead xl:text-[1.75rem] leading-none text-ink tracking-[-0.01em]">Panorama</span>
                <span className="font-sans text-caption xl:text-meta leading-none text-ink-3 mt-1 xl:mt-1.5">Scholarly Books</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden xl:flex items-center gap-3 flex-1 max-w-[520px] h-12 px-4 rounded-md border border-line-strong/70 bg-paper text-left font-sans text-ui text-ink-3 hover:border-ink transition-colors"
              aria-haspopup="dialog"
              aria-keyshortcuts="/"
            >
              <MagnifyingGlass size={18} aria-hidden="true" className="text-ink-2" />
              <span className="flex-1">{searchHint}</span>
              <kbd className="inline-flex items-center justify-center min-w-5 h-5 px-1 text-caption font-sans border border-line-strong/50 rounded-[4px] text-ink-3">/</kbd>
            </button>

            <div className="flex items-center gap-1 xl:gap-3">
              <Link href={localeHref("/for-authors", locale)} className="hidden xl:inline-flex btn btn-primary">{cta}</Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-ink hover:bg-stone"
                aria-haspopup="dialog"
              >
                <MagnifyingGlass size={20} aria-hidden="true" />
                <span className="sr-only">{t.search}</span>
              </button>
              <button
                type="button"
                className="xl:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 rounded-md text-ink hover:bg-stone"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? t.close : t.menu}
              >
                {menuOpen ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {/* Section navigation on its own row */}
        <nav className="hidden xl:block border-t border-line" aria-label="Main">
          <ul className="site-container flex items-center gap-8 h-14">
            {primaryNav.map((item) => {
              const active = isActive(item, path);
              return (
                <li key={item.href} className="h-full">
                  <NavLink
                    item={item}
                    href={localeHref(item.href, locale)}
                    current={active}
                    className={`relative inline-flex items-center h-full font-sans font-medium text-ui whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] ${
                      active ? "text-ink after:bg-brand" : "text-ink-2 hover:text-brand after:bg-transparent"
                    }`}
                  >
                    {item.label[locale]}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile / tablet menu sheet under the 64px bar */}
        <div
          id="mobile-menu"
          hidden={!menuOpen}
          className="xl:hidden fixed inset-x-0 top-16 h-[calc(100dvh-4rem)] bg-paper border-t border-line overflow-y-auto"
        >
          <nav className="site-container py-6" aria-label="Main">
            <ul>
              {primaryNav.map((item) => {
                const active = isActive(item, path);
                return (
                  <li key={item.href} className="border-b border-line">
                    <NavLink
                      item={item}
                      href={localeHref(item.href, locale)}
                      current={active}
                      className={`flex items-center justify-between min-h-[56px] font-serif text-h4 ${active ? "text-brand" : "text-ink"}`}
                    >
                      {item.label[locale]}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
            <Link href={localeHref("/for-authors", locale)} className="btn btn-primary btn-lg w-full mt-6">{cta}</Link>
            <p className="eyebrow mt-8 mb-2">{t.more}</p>
            <ul className="grid grid-cols-2 gap-x-6">
              {secondaryNav.map((item) => (
                <li key={item.href}>
                  <NavLink
                    item={item}
                    href={localeHref(item.href, locale)}
                    current={isActive(item, path)}
                    className="flex items-center min-h-[44px] font-sans text-ui text-ink-2 hover:text-brand aria-[current=page]:text-ink"
                  >
                    {item.label[locale]}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <LanguageMenu inline />
            </div>
          </nav>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} locale={locale} />
    </>
  );
}
