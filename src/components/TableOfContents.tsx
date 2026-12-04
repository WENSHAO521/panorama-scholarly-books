"use client";

import { useState } from "react";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import type { TocNode } from "@/domain/publishing/types";
import type { Locale } from "@/lib/locale";
import { isCollapsible, isGroup, tocTitle } from "@/lib/toc";

const copy = {
  en: { expand: "Expand all", collapse: "Collapse all", page: "Page" },
  "zh-Hant": { expand: "全部展開", collapse: "全部收合", page: "頁" },
  "zh-Hans": { expand: "全部展开", collapse: "全部收起", page: "页" },
} as const;

function allParents(nodes: TocNode[]): string[] {
  return nodes.flatMap((n) => (n.children?.length ? [n.id, ...allParents(n.children)] : []));
}

/**
 * Hierarchical contents: parts and volumes set apart, chapters at reading
 * size, sections indented. Printed page labels (never invented) are right
 * aligned. Long nested contents can be collapsed; a flat list cannot.
 */
export default function TableOfContents({ nodes, locale, bookLanguage }: { nodes: TocNode[]; locale: Locale; bookLanguage: string }) {
  const t = copy[locale];
  const collapsible = isCollapsible(nodes);
  // Collapsible contents open at the top level: parts show their chapters,
  // chapters hide their sections until asked.
  const [open, setOpen] = useState<Set<string>>(() => new Set(collapsible ? nodes.filter((n) => n.children?.length).map((n) => n.id) : allParents(nodes)));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const row = (node: TocNode, depth: number) => {
    const { text, lang } = tocTitle(node, locale, bookLanguage);
    const group = isGroup(node);
    const hasChildren = !!node.children?.length;
    const expanded = !hasChildren || open.has(node.id);
    const minor = node.type === "section" || node.type === "subsection";
    const listId = `toc-${node.id}`;
    const titleClass = group
      ? "font-serif font-semibold text-ink text-body"
      : minor
        ? "font-serif text-ink-2 text-ui"
        : "font-serif text-ink text-body";
    return (
      <li key={node.id}>
        <div
          className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-b border-line-soft ${group ? "pt-6 pb-3" : "py-3"}`}
          style={{ paddingInlineStart: `${depth * 1.25}rem` }}
        >
          {collapsible && hasChildren ? (
            <button
              type="button"
              onClick={() => toggle(node.id)}
              aria-expanded={expanded}
              aria-controls={listId}
              className={`flex items-baseline gap-2 text-left leading-snug min-h-[28px] hover:text-brand ${titleClass}`}
            >
              <CaretRight size={12} weight="bold" aria-hidden="true" className={`shrink-0 self-center transition-transform ${expanded ? "rotate-90" : ""}`} />
              <span lang={lang}>{text}</span>
            </button>
          ) : (
            <span lang={lang} className={`leading-snug ${titleClass}`}>{text}</span>
          )}
          {node.pageLabel && (
            <span className="font-sans text-meta tabular-nums text-ink-3 text-right">
              <span className="sr-only">{t.page} </span>
              {node.pageLabel}
            </span>
          )}
        </div>
        {hasChildren && expanded && (
          <ol id={listId}>{node.children!.map((c) => row(c, depth + 1))}</ol>
        )}
      </li>
    );
  };

  return (
    <div>
      {collapsible && (
        <div className="flex justify-end gap-x-5 mb-3 font-sans text-meta">
          <button type="button" className="link min-h-[32px]" onClick={() => setOpen(new Set(allParents(nodes)))}>{t.expand}</button>
          <button type="button" className="link min-h-[32px]" onClick={() => setOpen(new Set())}>{t.collapse}</button>
        </div>
      )}
      <ol className="border-t border-line">{nodes.map((n) => row(n, 0))}</ol>
    </div>
  );
}
