/**
 * Hierarchical table of contents (P1-08): display rules kept out of the
 * component so they can be tested without a browser.
 */
import type { Locale, TocNode, TocNodeType } from "@/domain/publishing/types";

/** Levels that group other entries and get a heading-like weight. */
const GROUP_TYPES: TocNodeType[] = ["volume", "part"];

export function isGroup(node: TocNode): boolean {
  return GROUP_TYPES.includes(node.type);
}

/**
 * Text shown for an entry on a page in `locale`. On a page in the book's own
 * language the original title is shown; otherwise the publisher's
 * translation if one exists, else the original. Never machine-converted.
 */
export function tocTitle(node: TocNode, locale: Locale, bookLanguage: string): { text: string; lang: string } {
  if (locale === bookLanguage) return { text: node.title, lang: bookLanguage };
  const t = node.titleTranslations?.[locale];
  return t ? { text: t, lang: locale } : { text: node.title, lang: bookLanguage };
}

export function countNodes(nodes: TocNode[]): number {
  return nodes.reduce((n, x) => n + 1 + countNodes(x.children ?? []), 0);
}

export function maxDepth(nodes: TocNode[], depth = 1): number {
  return nodes.reduce((d, x) => Math.max(d, x.children?.length ? maxDepth(x.children, depth + 1) : depth), 0);
}

/**
 * Collapsing helps only for long, nested contents (e.g. six parts with
 * eighteen chapters and their sections). A flat list never collapses.
 */
export function isCollapsible(nodes: TocNode[]): boolean {
  return maxDepth(nodes) >= 2 && countNodes(nodes) > 24;
}

/** True when any entry carries a printed page label. */
export function hasPageLabels(nodes: TocNode[]): boolean {
  return nodes.some((n) => !!n.pageLabel || hasPageLabels(n.children ?? []));
}
