"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { List, MagnifyingGlass, X } from "@phosphor-icons/react/dist/ssr";
import { LogoLockup } from "@/components/Logo";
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


  return (
    <>
      <a href="#main" className="skip-link">{t.skip}</a>
      {/* Stays at the top on every width; once the page scrolls it turns
          translucent with a blur, so the page reads through it faintly. */}
      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200 ${
          menuOpen
            ? "bg-paper border-line"
            : scrolled
              ? "bg-paper/80 backdrop-blur-md backdrop-saturate-150 border-line/80"
              : "bg-paper border-line"
        }`}
      >
        {/* One masthead row, as on small presses (Fitzcarraldo, Verso):
            the imprint on the left, five sections, search and language on
            the right. Secondary pages live in the footer. */}
        <div className="site-container">
          <div className="flex items-center justify-between gap-3 xl:gap-8 h-16 xl:h-[76px]">
            <Link href={localeHref("/", locale)} className="flex items-center shrink-0 rounded-control" aria-label="Panorama Scholarly Books — Home">
              <span className="xl:hidden"><LogoLockup size="sm" locale={locale} /></span>
              <span className="hidden xl:block"><LogoLockup size="lg" locale={locale} /></span>
            </Link>

            <nav className="hidden xl:block h-full" aria-label="Main">
              <ul className="flex items-center gap-9 h-full">
                {primaryNav.map((item) => {
                  const active = isActive(item, path);
                  return (
                    <li key={item.href} className="h-full">
                      <NavLink
                        item={item}
                        href={localeHref(item.href, locale)}
                        current={active}
                        className={`relative inline-flex items-center h-full font-sans text-ui whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] ${
                          active ? "text-ink after:bg-ink" : "text-ink-2 hover:text-ink after:bg-transparent"
                        }`}
                      >
                        {item.label[locale]}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-1 xl:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center justify-center gap-2 h-11 min-w-11 xl:px-3 rounded-control font-sans text-ui text-ink-2 hover:text-ink hover:bg-stone-soft transition-colors"
                aria-haspopup="dialog"
                aria-keyshortcuts="/"
              >
                <MagnifyingGlass size={20} aria-hidden="true" />
                <span className="sr-only xl:not-sr-only">{t.search}</span>
              </button>
              <div className="hidden xl:block"><LanguageMenu /></div>
              <button
                type="button"
                className="xl:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 rounded-control text-ink hover:bg-stone"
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
