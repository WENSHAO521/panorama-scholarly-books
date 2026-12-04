import type React from "react";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/Container";

export const breadcrumbLabel = { en: "Breadcrumb", "zh-Hant": "導覽路徑", "zh-Hans": "导航路径" } as const;

export type Crumb = { label: string; href: string; lang?: string };

const crumbLink = "hover:text-seal hover:underline underline-offset-4";

/**
 * The one back-trail used on every detail page: "← Parent / … / Current".
 * The first crumb carries the back arrow; the current page is the last item.
 */
export default function Breadcrumb({
  label,
  trail,
  current,
  currentLang,
}: {
  label: string;
  trail: Crumb[];
  current: React.ReactNode;
  currentLang?: string;
}) {
  return (
    <Container>
      <nav aria-label={label} className="pt-6 lg:pt-8">
        <ol className="flex items-center gap-2 font-sans text-meta text-ink-3 min-w-0">
          {trail.map((c, i) => (
            <li key={c.href} className={i === 0 ? "shrink-0 flex items-center gap-2" : "min-w-0 truncate flex items-center gap-2"}>
              {i > 0 && <span aria-hidden="true">/</span>}
              <Link href={c.href} lang={c.lang} className={i === 0 ? `inline-flex items-center gap-1.5 ${crumbLink}` : crumbLink}>
                {i === 0 && <ArrowLeft size={14} aria-hidden="true" />}
                {c.label}
              </Link>
            </li>
          ))}
          <li aria-hidden="true">/</li>
          <li className="min-w-0 truncate text-ink-2" aria-current="page" lang={currentLang}>
            {current}
          </li>
        </ol>
      </nav>
    </Container>
  );
}
