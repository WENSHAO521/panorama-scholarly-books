import type { Metadata } from "next";
import FaqPageClient from "@/app/_pages/faq/FaqPageClient";
import { localeAlternates } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "Answers on submitting a book, review, fees, copyright, open access and orders at Panorama Scholarly Books.",
  alternates: localeAlternates("/faq", "en"),
};

export default function Page() {
  return <FaqPageClient locale="en" />;
}
