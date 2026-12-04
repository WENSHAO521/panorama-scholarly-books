import type { Metadata } from "next";
import NewsPageClient from "@/app/_pages/news/NewsPageClient";
import { localeAlternates } from "@/lib/seo";

export const metadata: Metadata = {
  title: "News and notices",
  description: "Notices of changes to services, fees and policies at Panorama Scholarly Books.",
  alternates: localeAlternates("/news", "en"),
};

export default function Page() {
  return <NewsPageClient locale="en" />;
}
