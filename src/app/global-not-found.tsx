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
          <section className="px-3 -mt-[3.25rem]">
            <div className="cloth on-cloth mx-auto max-w-[1520px] grid lg:grid-cols-2">
              <div className="px-6 sm:px-12 lg:pl-[clamp(3rem,calc((100vw-1240px)/2-12px),140px)] pt-32 pb-12 lg:py-44 enter">
                <p className="meta">404</p>
                <h1 className="type-display mt-3">Page not found</h1>
                <p className="type-h2 text-white/80 mt-4"><span lang="zh-Hant">找不到頁面</span> / <span lang="zh-Hans">找不到页面</span></p>
              </div>
              <Photo name="rylands-hall" className="!rounded-none min-h-64 lg:min-h-full" priority />
            </div>
          </section>
          <Container>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-x-12 pt-12 lg:pt-20">
              {lines.map((l) => (
                <li key={l.lang} lang={l.lang} className="flex flex-col border-t border-line py-8">
                  <p className="type-h3">{l.heading}</p>
                  <p className="text-ink-2 mt-2 mb-6 flex-1">{l.body}</p>
                  <div className="flex flex-wrap gap-2">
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
