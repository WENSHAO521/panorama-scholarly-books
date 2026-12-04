"use client";

import Link from "next/link";
import Container from "@/components/Container";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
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
  en: { allPolicies: "All policies", policy: "Policy", lastUpdated: "Last updated:", contents: "Contents", others: "Policies" },
  "zh-Hant": { allPolicies: "所有政策", policy: "政策", lastUpdated: "最後更新：", contents: "本頁內容", others: "出版政策" },
  "zh-Hans": { allPolicies: "所有政策", policy: "政策", lastUpdated: "最后更新：", contents: "本页内容", others: "出版政策" },
} as const;

export default function PolicyLayout({ content, locale }: { content: PolicyContent; locale: Locale }) {
  const c = chrome[locale];
  const pathname = (usePathname() || "").replace(/\/$/, "");

  return (
    <>
      <section className="bg-stone-soft border-b border-line pt-6 pb-10 lg:pb-14">
        <Container>
          <Link href={localeHref("/policies", locale)} className="font-sans text-meta text-ink-2 hover:text-seal transition-colors inline-flex items-center gap-2 mb-8 lg:mb-10">
            <ArrowLeft size={14} weight="regular" /> {c.allPolicies}
          </Link>
          <span className="rule-ww mb-5" aria-hidden="true" />
          <p className="rubric mb-4">{c.policy}</p>
          <h1 className="type-h1 mb-3">{content.title[locale]}</h1>
          <p className="font-sans text-meta text-ink-3">{c.lastUpdated} {content.updated[locale]}</p>
        </Container>
      </section>
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-6 border-t-[3px] border-brand pt-4">
              <p className="eyebrow mb-4">{c.others}</p>
              <ul className="flex flex-col gap-2">
                {policies.map((p) => {
                  const active = pathname.endsWith(p.href);
                  return (
                    <li key={p.href}>
                      <Link
                        href={localeHref(p.href, locale)}
                        aria-current={active ? "page" : undefined}
                        className={`font-serif text-body transition-colors ${active ? "text-brand font-semibold" : "text-ink-2 hover:text-seal"}`}
                      >
                        {p.title[locale]}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
          <main className="lg:col-span-8 lg:col-start-5 font-serif text-body text-ink-2 leading-relaxed flex flex-col gap-12">
            {content.sections.map((s, i) => (
              <section key={i}>
                <h2 className="type-h3 mb-5 border-t-[3px] border-brand pt-4">{s.heading[locale]}</h2>
                {s.blocks.map((b, j) =>
                  b.type === "p" ? (
                    <p key={j} className="mb-4 last:mb-0">
                      {b.content[locale]}
                    </p>
                  ) : (
                    <ul key={j} className="border-t border-line mb-5 last:mb-0">
                      {b.items.map((item, k) => (
                        <li key={k} className="border-b border-line py-3">
                          {item[locale]}
                        </li>
                      ))}
                    </ul>
                  )
                )}
              </section>
            ))}
          </main>
        </div>
      </Container>
    </>
  );
}
