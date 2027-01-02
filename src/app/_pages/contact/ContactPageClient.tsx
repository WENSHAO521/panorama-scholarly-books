"use client";

import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import ContactForm from "./ContactForm";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import type { Locale } from "@/lib/locale";

const copy = {
  en: {
    eyebrow: "About",
    heading: "Contact us",
    subheading: "Publishing enquiries, requests for copies, institutional purchases and general correspondence.",
    email: "Email",
    allInquiries: "General enquiries",
    location: "Location",
    address: (
      <>
        Panorama Scholarly Group Limited
        <br />
        Room 1508, 15/F, Office Tower Two,
        <br />
        Grand Plaza, 625 Nathan Road,
        <br />
        Mong Kok, Kowloon, Hong Kong
      </>
    ),
    responseTime: "Response time",
    responseTimeText:
      "Enquiries are normally answered within 5–7 business days. For book proposals, an initial response is normally issued within 2–4 weeks.",
  },
  "zh-Hant": {
    eyebrow: "關於我們",
    heading: "聯絡我們",
    subheading: "出版諮詢、索取樣書、機構採購及其他一般事務，請按以下方式聯絡。",
    email: "電郵",
    allInquiries: "一般諮詢",
    location: "地址",
    address: <>Panorama Scholarly Group Limited
      <br />
      香港九龍旺角彌敦道625號雅蘭中心辦公樓二期15樓1508室
    </>,
    responseTime: "回覆時間",
    responseTimeText: "一般諮詢將於5至7個工作日內回覆；出版計劃書一般於二至四週內作出初步回覆。",
  },
  "zh-Hans": {
    eyebrow: "关于我们",
    heading: "联系我们",
    subheading: "出版咨询、索取样书、机构采购及其他一般事务，请按以下方式联系。",
    email: "电邮",
    allInquiries: "一般咨询",
    location: "地址",
    address: <>Panorama Scholarly Group Limited
      <br />
      香港九龙旺角弥敦道625号雅兰中心办公楼二期15楼1508室
    </>,
    responseTime: "回复时间",
    responseTimeText: "一般咨询将于5至7个工作日内回复；出版计划书一般于二至四周内作出初步回复。",
  },
} as const;

export default function ContactPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];

  return (
    <>
      <AnnouncementBanner locale={locale} />
      <PageHeader title={t.heading} lede={t.subheading} />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-12 items-start">
          <dl className="lg:col-span-4 lg:sticky lg:top-28 records">
            <div className="py-6 first:pt-5">
              <dt className="meta mb-1">{t.email} · {t.allInquiries}</dt>
              <dd><a href="mailto:books@panorama-sg.com" className="link text-lead break-all">books@panorama-sg.com</a></dd>
            </div>
            <div className="py-6">
              <dt className="meta mb-1">{t.location}</dt>
              <dd>{t.address}</dd>
            </div>
            <div className="py-6">
              <dt className="meta mb-1">{t.responseTime}</dt>
              <dd className="text-ink-2">{t.responseTimeText}</dd>
            </div>
          </dl>
          <div className="lg:col-span-8 min-w-0">
            <ContactForm locale={locale} />
          </div>
        </div>
      </Container>
    </>
  );
}
