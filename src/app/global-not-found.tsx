import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontVariables } from "./fonts";
import SiteChrome from "@/components/SiteChrome";
import Container from "@/components/Container";

export const metadata: Metadata = {
  title: "Page not found | Panorama Scholarly Books",
  robots: { index: false },
};

const lines = [
  { lang: "en", home: "/", heading: "Page not found", body: "The page you asked for has moved or no longer exists.", books: "Browse the catalogue", homeLabel: "Home" },
  { lang: "zh-Hant", home: "/zh-hant/", heading: "找不到頁面", body: "您要找的頁面已移動或不存在。", books: "瀏覽書目", homeLabel: "首頁" },
  { lang: "zh-Hans", home: "/zh-hans/", heading: "找不到页面", body: "您要找的页面已移动或不存在。", books: "浏览书目", homeLabel: "首页" },
];

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <SiteChrome>
          <section className="bg-stone-soft border-b border-line pt-10 pb-12 lg:pt-14 lg:pb-16">
            <Container>
              <span className="rule-ww mb-5" aria-hidden="true" />
              <p className="rubric mb-4">404</p>
              <h1 className="type-h1">Page not found</h1>
            </Container>
          </section>
          <Container>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-px bg-line border border-line mt-12 lg:mt-16">
              {lines.map((l) => (
                <li key={l.lang} lang={l.lang} className="bg-paper p-6 lg:p-8">
                  <p className="font-serif text-h4 text-ink font-semibold mb-3">{l.heading}</p>
                  <p className="font-serif text-body text-ink-2 leading-relaxed mb-6">{l.body}</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <Link href={`${l.home}books/`} className="link font-sans text-ui">{l.books}</Link>
                    <Link href={l.home} className="link font-sans text-ui">{l.homeLabel}</Link>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </SiteChrome>
      </body>
    </html>
  );
}
