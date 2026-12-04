"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ListBullets, MagnifyingGlass, SlidersHorizontal, SquaresFour, X } from "@phosphor-icons/react/dist/ssr";
import { catalogue, type Book } from "@/data/books";
import BookCard, { BookEntry } from "@/components/BookCard";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { type Locale } from "@/lib/locale";
import { bookTypeLabel, subjectLabel } from "@/lib/i18nLabels";
import { publications } from "@/data/publications";
import { series } from "@/data/series";
import { catalogueEntries, catalogueVocabulary, searchDocuments } from "@/lib/catalogue";
import {
  FILTER_KEYS,
  effectiveSort,
  emptyFilters,
  facetOptions,
  parseQuery,
  runQuery,
  serializeQuery,
  type CatalogueQuery,
  type FilterKey,
  type SortKey,
  type ViewMode,
} from "@/lib/catalogueQuery";

type L = Record<Locale, string>;

const copy = {
  en: {
    eyebrow: "Catalogue",
    heading: "Books",
    lede: "Published and forthcoming titles from Panorama Scholarly Books. Search by title, author, subject or ISBN.",
    searchLabel: "Search the catalogue",
    searchPlaceholder: "Title, author, subject or ISBN",
    sort: "Sort by",
    relevance: "Relevance",
    newest: "Newest first",
    oldest: "Oldest first",
    title: "Title A–Z",
    view: "View",
    grid: "Covers",
    list: "List",
    filters: "Filter",
    filtersHeading: "Filter the catalogue",
    active: "Active filters",
    clearAll: "Clear all",
    apply: "Show results",
    close: "Close",
    remove: "Remove filter",
    results: (n: number, total: number) =>
      n === total ? `${total} ${total === 1 ? "title" : "titles"}` : `${n} of ${total} ${total === 1 ? "title" : "titles"}`,
    query: "Search",
    noMatch: "No titles match these criteria.",
    noMatchHint: "Check the spelling, try a broader subject, or clear the filters to see the full catalogue.",
    reset: "Show all titles",
    viewBook: "View catalogue record",
    growingHeading: "About the catalogue",
    growing:
      "Titles are added to the catalogue on completion of editorial review and production. Forthcoming titles are listed once formally announced. Manuscript enquiries may be addressed to",
  },
  "zh-Hant": {
    eyebrow: "出版目錄",
    heading: "書目",
    lede: "Panorama Scholarly Books 已出版及即將出版之書目。可依書名、作者、學科或 ISBN 搜尋。",
    searchLabel: "搜尋書目",
    searchPlaceholder: "書名、作者、學科或 ISBN",
    sort: "排序",
    relevance: "相關性",
    newest: "最新優先",
    oldest: "最早優先",
    title: "依書名",
    view: "顯示方式",
    grid: "封面",
    list: "列表",
    filters: "篩選",
    filtersHeading: "篩選書目",
    active: "已啟用的篩選",
    clearAll: "全部清除",
    apply: "查看結果",
    close: "關閉",
    remove: "移除篩選",
    results: (n: number, total: number) => (n === total ? `共 ${total} 種書目` : `${total} 種中符合 ${n} 種`),
    query: "搜尋",
    noMatch: "沒有符合條件的書目。",
    noMatchHint: "請檢查拼寫、嘗試較廣的學科，或清除篩選以查看完整書目。",
    reset: "顯示全部書目",
    viewBook: "查看書目詳情",
    growingHeading: "書目說明",
    growing: "Panorama Scholarly Books 書目於完成審稿及編輯製作後收錄；即將出版之書目於正式公布後列出。書稿諮詢請聯絡",
  },
  "zh-Hans": {
    eyebrow: "出版目录",
    heading: "书目",
    lede: "Panorama Scholarly Books 已出版及即将出版的书目。可按书名、作者、学科或 ISBN 搜索。",
    searchLabel: "搜索书目",
    searchPlaceholder: "书名、作者、学科或 ISBN",
    sort: "排序",
    relevance: "相关性",
    newest: "最新优先",
    oldest: "最早优先",
    title: "按书名",
    view: "显示方式",
    grid: "封面",
    list: "列表",
    filters: "筛选",
    filtersHeading: "筛选书目",
    active: "已启用的筛选",
    clearAll: "全部清除",
    apply: "查看结果",
    close: "关闭",
    remove: "移除筛选",
    results: (n: number, total: number) => (n === total ? `共 ${total} 种书目` : `${total} 种中符合 ${n} 种`),
    query: "搜索",
    noMatch: "没有符合条件的书目。",
    noMatchHint: "请检查拼写、尝试更宽泛的学科，或清除筛选以查看完整书目。",
    reset: "显示全部书目",
    viewBook: "查看书目详情",
    growingHeading: "书目说明",
    growing: "Panorama Scholarly Books 书目于完成审稿及编辑制作后收录；即将出版的书目于正式公布后列出。书稿咨询请联系",
  },
} as const;

const dimensionLabel: Record<FilterKey, L> = {
  subject: { en: "Subject", "zh-Hant": "學科", "zh-Hans": "学科" },
  status: { en: "Publication status", "zh-Hant": "出版狀態", "zh-Hans": "出版状态" },
  year: { en: "Year", "zh-Hant": "出版年份", "zh-Hans": "出版年份" },
  lang: { en: "Language", "zh-Hant": "語言", "zh-Hans": "语言" },
  type: { en: "Book type", "zh-Hant": "圖書類型", "zh-Hans": "图书类型" },
  series: { en: "Series", "zh-Hant": "書系", "zh-Hans": "书系" },
  format: { en: "Format", "zh-Hant": "出版形式", "zh-Hans": "出版形式" },
  access: { en: "Access", "zh-Hant": "取得方式", "zh-Hans": "获取方式" },
  availability: { en: "Availability", "zh-Hant": "發行狀態", "zh-Hans": "发行状态" },
};

const valueLabels: Partial<Record<FilterKey, Record<string, L>>> = {
  status: {
    published: { en: "Published", "zh-Hant": "已出版", "zh-Hans": "已出版" },
    forthcoming: { en: "Forthcoming", "zh-Hant": "即將出版", "zh-Hans": "即将出版" },
  },
  lang: {
    en: { en: "English", "zh-Hant": "英文", "zh-Hans": "英文" },
    "zh-Hans": { en: "Chinese (Simplified)", "zh-Hant": "簡體中文", "zh-Hans": "简体中文" },
    "zh-Hant": { en: "Chinese (Traditional)", "zh-Hant": "繁體中文", "zh-Hans": "繁体中文" },
  },
  format: {
    hardcover: { en: "Hardcover", "zh-Hant": "精裝", "zh-Hans": "精装" },
    paperback: { en: "Paperback", "zh-Hant": "平裝", "zh-Hans": "平装" },
    pdf: { en: "PDF", "zh-Hant": "PDF", "zh-Hans": "PDF" },
    epub: { en: "EPUB", "zh-Hant": "EPUB", "zh-Hans": "EPUB" },
    other: { en: "Other", "zh-Hant": "其他", "zh-Hans": "其他" },
  },
  access: { open: { en: "Open access", "zh-Hant": "開放獲取", "zh-Hans": "开放获取" } },
  availability: {
    available: { en: "Available", "zh-Hant": "可訂購", "zh-Hans": "可订购" },
    preorder: { en: "Pre-order", "zh-Hant": "可預訂", "zh-Hans": "可预订" },
    "out-of-stock": { en: "Out of stock", "zh-Hant": "暫時缺貨", "zh-Hans": "暂时缺货" },
    "not-for-sale": { en: "Not for sale", "zh-Hant": "非賣品", "zh-Hans": "非卖品" },
    discontinued: { en: "Discontinued", "zh-Hant": "已停止發行", "zh-Hans": "已停止发行" },
    "inquiry-only": { en: "By enquiry", "zh-Hant": "諮詢訂購", "zh-Hans": "咨询订购" },
  },
};

const LEGACY_TYPE_KEY: Record<string, string> = {
  monograph: "Monograph",
  "edited-volume": "Edited Volume",
  textbook: "Textbook",
  "research-report": "Research Report",
  "conference-proceedings": "Conference Proceedings",
};

function optionLabel(key: FilterKey, value: string, locale: Locale): string {
  if (key === "subject") {
    const en = publications.subjects.find((s) => s.id === value)?.label.en ?? value;
    return subjectLabel(en, locale);
  }
  if (key === "type") return bookTypeLabel(LEGACY_TYPE_KEY[value] ?? value, locale);
  if (key === "series") return series.find((s) => s.id === value)?.title[locale] ?? value;
  if (key === "year") return value;
  return valueLabels[key]?.[value]?.[locale] ?? value;
}

/** Dimensions shown, in this order. Status and type first: they matter most. */
const DIMENSIONS: FilterKey[] = ["status", "subject", "type", "lang", "year", "series", "format", "access", "availability"];
// "Not released" duplicates the Forthcoming status; it is not offered as an availability filter.
const HIDDEN_VALUES: Partial<Record<FilterKey, string[]>> = { availability: ["not-released"] };

const VIEW_KEY = "psb.catalogue.view";
const bySlug = new Map<string, Book>(catalogue.map((b) => [b.slug, b]));
const defaultView = (): ViewMode => (catalogueEntries.length <= 12 ? "list" : "grid");

function readStoredView(): ViewMode | undefined {
  try {
    const v = window.localStorage.getItem(VIEW_KEY);
    return v === "grid" || v === "list" ? v : undefined;
  } catch {
    return undefined;
  }
}

function FilterGroups({
  locale,
  query,
  toggle,
  idPrefix,
}: {
  locale: Locale;
  query: CatalogueQuery;
  toggle: (key: FilterKey, value: string) => void;
  idPrefix: string;
}) {
  const facets = useMemo(() => facetOptions(catalogueEntries, query.filters), [query.filters]);
  return (
    <div className="grid gap-6">
      {DIMENSIONS.filter((k) => facets[k]).map((key) => {
        const options = facets[key]!.filter((o) => !HIDDEN_VALUES[key]?.includes(o.value));
        // Named options read in the reader's language order; years stay newest first.
        if (key === "subject" || key === "series" || key === "type" || key === "lang")
          options.sort((a, b) => optionLabel(key, a.value, locale).localeCompare(optionLabel(key, b.value, locale), locale));
        if (options.length === 0) return null;
        return (
          <fieldset key={key} className="min-w-0">
            <legend className="font-sans text-meta font-medium text-ink mb-2">{dimensionLabel[key][locale]}</legend>
            <ul className="grid gap-0.5">
              {options.map((o) => {
                const id = `${idPrefix}-${key}-${o.value}`;
                const checked = (query.filters[key] as string[]).includes(o.value);
                return (
                  <li key={o.value}>
                    <label htmlFor={id} className="flex items-start gap-2.5 py-1.5 min-h-[32px] cursor-pointer font-sans text-ui text-ink-2 hover:text-ink">
                      <input
                        id={id}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(key, o.value)}
                        className="mt-[3px] h-4 w-4 shrink-0 accent-[var(--color-ink)]"
                      />
                      <span className="min-w-0 flex-1">{optionLabel(key, o.value, locale)}</span>
                      <span className="text-meta text-ink-3 tabular-nums">{o.count}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );
}

export default function BooksPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [query, setQuery] = useState<CatalogueQuery>({ q: "", filters: emptyFilters() });
  const [view, setView] = useState<ViewMode>(defaultView);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const sortId = useId();

  // The page is prerendered without a query string, so URL state can only be
  // read after hydration; back/forward re-reads it.
  const readUrl = useCallback(() => {
    const parsed = parseQuery(new URLSearchParams(window.location.search), catalogueVocabulary);
    setQuery(parsed);
    setView(parsed.view ?? readStoredView() ?? defaultView());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    readUrl();
    setReady(true);
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [readUrl]);

  /** Typing replaces the history entry; discrete choices add one. */
  const commit = useCallback((next: CatalogueQuery, mode: "push" | "replace") => {
    setQuery(next);
    const qs = serializeQuery(next);
    const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  const toggle = (key: FilterKey, value: string) => {
    const current = query.filters[key] as string[];
    const nextValues = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    commit({ ...query, filters: { ...query.filters, [key]: nextValues } }, "push");
  };

  const chooseView = (v: ViewMode) => {
    setView(v);
    try {
      window.localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage unavailable: the URL still carries the choice */
    }
    commit({ ...query, view: v }, "push");
  };

  const results = useMemo(
    () => runQuery(catalogueEntries, searchDocuments, query, locale).map((e) => bySlug.get(e.slug)).filter((b): b is Book => !!b),
    [query, locale],
  );
  const sort = effectiveSort(query);

  const chips = [
    ...(query.q.trim() ? [{ key: "q", label: `${t.query}: “${query.q.trim()}”`, clear: () => commit({ ...query, q: "" }, "push") }] : []),
    ...FILTER_KEYS.flatMap((key) =>
      (query.filters[key] as string[]).map((value) => ({
        key: `${key}-${value}`,
        label: `${dimensionLabel[key][locale]}: ${optionLabel(key, value, locale)}`,
        clear: () => toggle(key, value),
      })),
    ),
  ];
  const activeFilterCount = chips.length - (query.q.trim() ? 1 : 0);

  const clearAll = () => commit({ ...query, q: "", filters: emptyFilters() }, "push");

  // Drawer: Escape closes, focus moves in and returns to the opener, page scroll is locked.
  useEffect(() => {
    if (!drawerOpen) return;
    const opener = openerRef.current;
    const drawer = drawerRef.current;
    drawer?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
      if (e.key === "Tab" && drawer) {
        const items = Array.from(drawer.querySelectorAll<HTMLElement>("button, input, a[href]"));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [drawerOpen]);

  // Rendered twice (desktop sidebar, mobile header); each copy needs its own id
  // so its label focuses the visible field.
  // The drawer only exists below lg. If the viewport widens while it is open
  // (a tablet rotated to landscape), close it so its scroll lock and key
  // handler are released.
  useEffect(() => {
    if (!drawerOpen) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const close = () => mq.matches && setDrawerOpen(false);
    close();
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, [drawerOpen]);

  const searchForm = (inputId: string) => (
    <form role="search" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor={inputId} className="block meta mb-1.5">{t.searchLabel}</label>
      <div className="relative">
        <MagnifyingGlass size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          value={query.q}
          onChange={(e) => commit({ ...query, q: e.target.value }, "replace")}
          placeholder={t.searchPlaceholder}
          className="field !pl-11"
          enterKeyHint="search"
        />
      </div>
    </form>
  );

  const viewToggle = (
    <div role="group" aria-label={t.view} className="inline-flex border border-line rounded-sm">
      {(["list", "grid"] as ViewMode[]).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => chooseView(v)}
          aria-pressed={view === v}
          title={v === "grid" ? t.grid : t.list}
          className={`inline-flex items-center gap-1.5 h-9 px-3 font-sans text-meta ${
            view === v ? "bg-ink text-paper" : "text-ink-2 hover:text-ink hover:bg-stone-soft"
          } ${v === "grid" ? "border-l border-line" : ""}`}
        >
          {v === "grid" ? <SquaresFour size={16} aria-hidden="true" /> : <ListBullets size={16} aria-hidden="true" />}
          <span>{v === "grid" ? t.grid : t.list}</span>
        </button>
      ))}
    </div>
  );

  const sortSelect = (
    <div className="flex items-center gap-2">
      <label htmlFor={sortId} className="meta whitespace-nowrap">{t.sort}</label>
      <div className="relative">
        <select
          id={sortId}
          value={sort}
          onChange={(e) => commit({ ...query, sort: e.target.value as SortKey }, "push")}
          className="field !h-9 !py-0 !text-meta appearance-none pr-8 cursor-pointer"
        >
          {query.q.trim() && <option value="relevance">{t.relevance}</option>}
          <option value="newest">{t.newest}</option>
          <option value="oldest">{t.oldest}</option>
          <option value="title">{t.title}</option>
        </select>
        <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.heading} lede={t.lede} />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6 pt-8 lg:pt-12">
          {/* Desktop: search and filters on the left. */}
          <aside className="hidden lg:block lg:col-span-3" aria-label={t.filtersHeading}>
            <div className="grid gap-6 pb-4">
              {searchForm("catalogue-search")}
              <div className="border-t border-line pt-5">
                <FilterGroups locale={locale} query={query} toggle={toggle} idPrefix="side" />
              </div>
            </div>
          </aside>

          <div className="lg:col-span-9 min-w-0">
            {/* Mobile and tablet: compact search and a filter button. */}
            <div className="lg:hidden grid gap-3 mb-6">
              {searchForm("catalogue-search-compact")}
              <div>
                <button
                  ref={openerRef}
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-haspopup="dialog"
                  aria-expanded={drawerOpen}
                  className="btn btn-secondary btn-sm"
                >
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  {t.filters}
                  {activeFilterCount > 0 && <span className="tabular-nums">({activeFilterCount})</span>}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-4 border-b border-ink">
              <p className="font-sans font-medium text-ui text-ink" role="status" aria-live="polite">
                {ready ? t.results(results.length, catalogueEntries.length) : t.results(catalogueEntries.length, catalogueEntries.length)}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {sortSelect}
                {viewToggle}
              </div>
            </div>

            {chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-4" aria-label={t.active} role="group">
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={c.clear}
                    className="tag !bg-stone-soft !border-line !text-ink hover:!border-ink min-h-[32px]"
                    aria-label={`${t.remove}: ${c.label}`}
                  >
                    {c.label}
                    <X size={12} weight="bold" aria-hidden="true" />
                  </button>
                ))}
                {chips.length > 1 && (
                  <button type="button" onClick={clearAll} className="font-sans text-meta font-medium text-brand underline underline-offset-4 px-1 min-h-[32px]">
                    {t.clearAll}
                  </button>
                )}
              </div>
            )}

            {results.length === 0 ? (
              <div className="py-16 sm:py-24 text-center">
                <p className="type-h3">{t.noMatch}</p>
                <p className="text-ink-2 mt-3 max-w-[48ch] mx-auto">{t.noMatchHint}</p>
                <button type="button" onClick={clearAll} className="btn btn-secondary mt-8">
                  {t.reset}
                </button>
              </div>
            ) : view === "list" ? (
              <ul className="divide-y divide-line">
                {results.map((book) => (
                  <li key={book.slug} data-result className="py-10 lg:py-12">
                    <BookEntry book={book} locale={locale} headingLevel={2} moreLabel={t.viewBook} />
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="grid grid-cols-2 md:grid-cols-3 gap-x-5 sm:gap-x-8 gap-y-12 pt-8">
                {results.map((book) => (
                  <li key={book.slug} data-result>
                    <BookCard book={book} locale={locale} />
                  </li>
                ))}
              </ul>
            )}

            <aside className="mt-6 border-t border-ink pt-5">
              <h2 className="font-sans font-medium text-ui text-ink">{t.growingHeading}</h2>
              <p className="meta mt-2 max-w-[48em]">
                {t.growing}{" "}
                <a href="mailto:books@panorama-sg.com" className="link">books@panorama-sg.com</a>.
              </p>
            </aside>
          </div>
        </div>
      </Container>

      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-drawer-title"
            className="absolute inset-y-0 right-0 w-[min(24rem,100%)] bg-paper flex flex-col shadow-[var(--shadow-raise)]"
          >
            <div className="flex items-center justify-between px-5 h-14 border-b border-line shrink-0">
              <h2 id="filter-drawer-title" className="font-sans font-medium text-ui text-ink">{t.filtersHeading}</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="inline-flex items-center justify-center h-11 w-11 -mr-3 text-ink-2 hover:text-ink" aria-label={t.close}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FilterGroups locale={locale} query={query} toggle={toggle} idPrefix="drawer" />
            </div>
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-line shrink-0">
              <button type="button" onClick={() => commit({ ...query, filters: emptyFilters() }, "push")} className="font-sans text-ui font-medium text-brand underline underline-offset-4 min-h-[44px]">
                {t.clearAll}
              </button>
              <button type="button" onClick={() => setDrawerOpen(false)} className="btn btn-primary">
                {t.apply} ({results.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
