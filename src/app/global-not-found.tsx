import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontVariables } from "./fonts";
import SiteChrome from "@/components/SiteChrome";
import Container from "@/components/Container";
import { Photo } from "@/components/PageHeader";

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
          <section className="pt-14 pb-10 lg:pt-24 lg:pb-14">
            <Container>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-center">
                <div className="lg:col-span-7 enter">
                  <p className="kicker mb-5">404</p>
                  <h1 className="type-display">Page not found</h1>
                  <p lang="zh-Hant" className="type-h2 !text-ink-3 mt-3">找不到頁面</p>
                </div>
                <div className="lg:col-span-5 enter-2">
                  <Photo name="rylands-hall" ratio="4 / 3" priority />
                </div>
              </div>
            </Container>
          </section>
          <Container>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {lines.map((l) => (
                <li key={l.lang} lang={l.lang} className="card p-6 lg:p-8 flex flex-col">
                  <p className="type-h3 mb-3">{l.heading}</p>
                  <p className="text-ink-2 leading-relaxed mb-6 flex-1">{l.body}</p>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`${l.home}books/`} className="btn btn-primary btn-sm">{l.books}</Link>
                    <Link href={l.home} className="btn btn-secondary btn-sm">{l.homeLabel}</Link>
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
