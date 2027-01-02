"use client";

import Link from "next/link";
import SectionNav, { DocLayout, DocSection } from "@/components/SectionNav";
import Breadcrumb, { breadcrumbLabel } from "@/components/Breadcrumb";
import { usePathname } from "next/navigation";
import { localeHref, type Locale } from "@/lib/locale";
import { policies } from "@/app/_pages/policies/PoliciesPageClient";

export type Bi = { en: React.ReactNode; "zh-Hant": React.ReactNode; "zh-Hans": React.ReactNode };

export type PolicyBlock =
  | { type: "p"; content: Bi }
  | { type: "list"; items: Bi[] };

export interface PolicySection {
  heading: Bi;
  blocks: PolicyBlock[];
}

export interface PolicyContent {
  title: Bi;
  updated: { en: string; "zh-Hant": string; "zh-Hans": string };
  sections: PolicySection[];
}

const chrome = {
  en: { lastUpdated: "Last updated:", contents: "On this page", others: "Policies" },
  "zh-Hant": { lastUpdated: "最後更新：", contents: "本頁內容", others: "出版政策" },
  "zh-Hans": { lastUpdated: "最后更新：", contents: "本页内容", others: "出版政策" },
} as const;

export default function PolicyLayout({ content, locale }: { content: PolicyContent; locale: Locale }) {
  const c = chrome[locale];
  const pathname = (usePathname() || "").replace(/\/$/, "");

  return (
    <>
      <Breadcrumb label={breadcrumbLabel[locale]} trail={[{ label: c.others, href: localeHref("/policies", locale) }]} current={content.title[locale]} />
      <header className="site-container pt-10 pb-14 lg:pt-16 lg:pb-20 enter">
        <h1 className="type-h1">{content.title[locale]}</h1>
        <p className="meta mt-3">{c.lastUpdated} {content.updated[locale]}</p>
      </header>
      <DocLayout
        nav={
          <SectionNav label={c.contents} items={content.sections.map((s, i) => ({ id: `s${i + 1}`, label: s.heading[locale] }))}>
            <p className="eyebrow mb-3">{c.others}</p>
            <ul className="grid gap-2.5 text-ui">
              {policies.filter((p) => !pathname.endsWith(p.href)).map((p) => (
                <li key={p.href}><Link href={localeHref(p.href, locale)} className="draw text-ink-2 hover:text-ink">{p.title[locale]}</Link></li>
              ))}
            </ul>
          </SectionNav>
        }
      >
        {content.sections.map((s, i) => (
          <DocSection key={i} id={`s${i + 1}`} title={s.heading[locale]}>
            <div className="grid gap-5 text-ink-2 max-w-[46em]">
              {s.blocks.map((b, j) =>
                b.type === "p" ? (
                  <p key={j}>{b.content[locale]}</p>
                ) : (
                  <ul key={j} className="dash-list">
                    {b.items.map((item, k) => <li key={k}>{item[locale]}</li>)}
                  </ul>
                ),
              )}
            </div>
          </DocSection>
        ))}
        <nav aria-label={c.others} className="lg:hidden">
          <p className="type-h3 mb-3">{c.others}</p>
          <ul className="records">
            {policies.filter((p) => !pathname.endsWith(p.href)).map((p) => (
              <li key={p.href}><Link href={localeHref(p.href, locale)} className="block py-3.5">{p.title[locale]}</Link></li>
            ))}
          </ul>
        </nav>
      </DocLayout>
    </>
  );
}
