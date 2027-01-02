"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { CaretDown, List, MagnifyingGlass, X } from "@phosphor-icons/react/dist/ssr";
import { LogoLockup } from "@/components/Logo";
import LanguageMenu from "@/components/LanguageMenu";
import SearchDialog from "@/components/SearchDialog";
import SlidingPill from "@/components/motion/SlidingPill";
import { getLocaleFromPathname, localeHref, stripLocalePrefix, type Locale } from "@/lib/locale";
import { primaryNav, isActive, type NavItem } from "@/lib/nav";

const copy = {
  en: { search: "Search", menu: "Menu", close: "Close menu", skip: "Skip to content" },
  "zh-Hant": { search: "搜尋", menu: "選單", close: "關閉選單", skip: "跳至主要內容" },
  "zh-Hans": { search: "搜索", menu: "菜单", close: "关闭菜单", skip: "跳至主要内容" },
} as const;

// /authors, /news and /faq were added after the first deploy; a client-side
// transition into them can 404 against a stale cached route manifest on this
// static host, so they use a full navigation.
function NavLink({ item, locale, path, className, children, onClick }: {
  item: NavItem;
  locale: Locale;
  path: string;
  className: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const href = localeHref(item.href, locale);
  const current = path === item.href || path.startsWith(`${item.href}/`);
  const props = { className, onClick, "aria-current": current ? ("page" as const) : undefined };
  return item.hardNav ? <a href={`${href}/`} {...props}>{children}</a> : <Link href={href} {...props}>{children}</Link>;
}

export default function Nav() {
  const pathname = usePathname() || "/";
  const locale = getLocaleFromPathname(pathname);
  const path = stripLocalePrefix(pathname).replace(/\/$/, "") || "/";
  const t = copy[locale];
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panel, setPanel] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const closing = useRef<number | undefined>(undefined);

  // Close overlays on navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
    setPanel(null);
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
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    // The sheet only exists below lg; a rotated tablet must get its scroll back.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => mq.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  const openPanel = (id: string | null) => {
    window.clearTimeout(closing.current);
    setPanel(id);
  };
  // A short grace period, so the pointer can travel from item to panel.
  const closeSoon = () => {
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setPanel(null), 160);
  };
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setPanel(null);
  };

  const activeHref = primaryNav.find((i) => isActive(i, path))?.href ?? null;
  const pillOn = hovered ?? panel ?? activeHref;
  const itemCls = "relative isolate inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-ui whitespace-nowrap text-ink cursor-pointer";

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">{t.skip}</a>
      <header className="sticky top-3 z-40 px-3 h-16">
        <div className={`glass mx-auto max-w-[1256px] h-16 rounded-full flex items-center justify-between sm:gap-3 pl-4 pr-1 sm:pl-5 sm:pr-2.5 ${menuOpen ? "!bg-none !bg-white" : ""}`}>
          <Link href={localeHref("/", locale)} className="flex items-center shrink-0 rounded-sm" aria-label="Panorama Scholarly Books — Home">
            <LogoLockup size="sm" locale={locale} />
          </Link>

          <nav className="hidden lg:block" aria-label="Main" onMouseLeave={() => setHovered(null)}>
            <ul className="flex items-center">
              {primaryNav.map((item) => {
                const pill = pillOn === item.href && <SlidingPill group="nav" className="bg-ink/[0.07]" />;
                if (!item.children)
                  return (
                    <li key={item.href} onMouseEnter={() => { setHovered(item.href); closeSoon(); }}>
                      <NavLink item={item} locale={locale} path={path} className={itemCls}>
                        {pill}
                        {item.label[locale]}
                      </NavLink>
                    </li>
                  );
                const open = panel === item.href;
                const id = `nav-${item.href.slice(1)}`;
                return (
                  <li
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => { setHovered(item.href); openPanel(item.href); }}
                    onMouseLeave={closeSoon}
                    onBlur={onBlur}
                    onKeyDown={(e) => {
                      if (e.key !== "Escape" || !open) return;
                      setPanel(null);
                      e.currentTarget.querySelector("button")?.focus();
                    }}
                  >
                    <button
                      type="button"
                      className={itemCls}
                      aria-expanded={open}
                      aria-controls={id}
                      // A mouse has already opened the panel by hovering; a click must not close it again.
                      onClick={(e) => openPanel(open && e.detail === 0 ? null : item.href)}
                    >
                      {pill}
                      {item.label[locale]}
                      <CaretDown size={11} weight="bold" aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {open && (
                        <motion.div
                          id={id}
                          className="absolute left-1/2 top-full pt-4 w-[21rem] -ml-[10.5rem]"
                          initial={{ opacity: 0, y: -8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.14 } }}
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          style={{ transformOrigin: "50% 0%" }}
                        >
                          <ul className="p-2 rounded-[var(--radius-xl)] bg-surface shadow-[var(--shadow-raise)] ring-1 ring-ink/[0.07]">
                            {item.children.map((c) => (
                              <li key={c.href}>
                                <NavLink
                                  item={c}
                                  locale={locale}
                                  path={path}
                                  onClick={() => setPanel(null)}
                                  className="block px-4 py-3 rounded-[var(--radius-lg)] hover:bg-stone-soft transition-colors aria-[current=page]:text-brand"
                                >
                                  <span className="block text-ui font-medium">{c.label[locale]}</span>
                                  <span className="block text-meta text-ink-3 mt-0.5">{c.note?.[locale]}</span>
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center">
            <button type="button" onClick={() => setSearchOpen(true)} className="btn-icon" aria-haspopup="dialog" aria-keyshortcuts="/" aria-label={t.search}>
              <MagnifyingGlass size={20} aria-hidden="true" />
            </button>
            <div className="hidden lg:block"><LanguageMenu /></div>
            <button
              type="button"
              className="btn-icon lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t.close : t.menu}
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Phone and tablet menu: a full sheet under the header bar. */}
      <div id="mobile-menu" hidden={!menuOpen} className="lg:hidden fixed inset-0 z-30 bg-paper overflow-y-auto pt-24 pb-10">
        <nav className="site-container" aria-label="Main">
          <ul>
            {primaryNav.filter((i) => !i.children).map((item, i) => (
              <li key={item.href} className="enter" style={{ animationDelay: `${i * 45}ms` }}>
                <NavLink item={item} locale={locale} path={path} className="flex items-center min-h-[56px] text-h3 font-medium aria-[current=page]:text-brand">
                  {item.label[locale]}
                </NavLink>
              </li>
            ))}
          </ul>
          {primaryNav.filter((i) => i.children).map((item, i) => (
            <div key={item.href} className="enter mt-5 pt-5 border-t border-line" style={{ animationDelay: `${(i + 3) * 45}ms` }}>
              <p className="eyebrow mb-1">{item.label[locale]}</p>
              <ul className="grid sm:grid-cols-2 gap-x-6">
                {item.children!.map((c) => (
                  <li key={c.href}>
                    <NavLink item={c} locale={locale} path={path} className="flex items-center min-h-[46px] text-lead aria-[current=page]:text-brand">
                      {c.label[locale]}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-8"><LanguageMenu inline /></div>
        </nav>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} locale={locale} />
    </MotionConfig>
  );
}
