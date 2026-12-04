"use client";

import Container from "@/components/Container";
import ContactForm from "./ContactForm";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import type { Locale } from "@/lib/locale";

const copy = {
  en: {
    eyebrow: "Contact",
    heading: "Contact us",
    subheading: "Publishing enquiries, requests for copies, institutional purchases and general correspondence.",
    email: "Email",
    allInquiries: "General enquiries",
    location: "Location",
    address: (
      <>
        Panorama Scholarly Group Limited
        <br />
        Room 1508, 15/F., Office Tower Two,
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
    eyebrow: "聯絡我們",
    heading: "聯絡我們",
    subheading: "出版諮詢、索取樣書、機構採購及其他一般事務，請按以下方式聯絡。",
    email: "電郵",
    allInquiries: "一般諮詢",
    location: "地址",
    address: <>Panorama Scholarly Group Limited
      <br />
      香港旺角彌敦道625號雅蘭中心辦公樓二期15樓1508室
    </>,
    responseTime: "回覆時間",
    responseTimeText: "一般諮詢將於5至7個工作日內回覆；出版計劃書一般於二至四週內作出初步回覆。",
  },
  "zh-Hans": {
    eyebrow: "联系我们",
    heading: "联系我们",
    subheading: "出版咨询、索取样书、机构采购及其他一般事务，请按以下方式联系。",
    email: "电邮",
    allInquiries: "一般咨询",
    location: "地址",
    address: <>Panorama Scholarly Group Limited
      <br />
      香港旺角弥敦道625号雅兰中心办公楼二期15楼1508室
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
      <section className="bg-stone-soft border-b border-line pt-10 pb-12 lg:pt-14 lg:pb-16">
        <Container>
          <span className="rule-ww mb-5" aria-hidden="true" />
          <p className="rubric mb-4">
            {t.eyebrow}
          </p>
          <h1 className="type-h1 mb-4">
            {t.heading}
          </h1>
          <p className="lede max-w-[62ch]">
            {t.subheading}
          </p>
        </Container>
      </section>

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <aside className="lg:col-span-3 mb-12 lg:mb-0">
            <dl className="sticky top-6 border-t-[3px] border-brand pt-4 flex flex-col gap-8">
              <div>
                <dt className="eyebrow mb-2">{t.email}</dt>
                <dd>
                  <a href="mailto:books@panorama-sg.com" className="link font-serif text-lead break-all">
                    books@panorama-sg.com
                  </a>
                  <p className="font-sans text-meta text-ink-3 mt-1">{t.allInquiries}</p>
                </dd>
              </div>
              <div className="border-t border-line pt-6">
                <dt className="eyebrow mb-2">{t.location}</dt>
                <dd className="font-serif text-body text-ink-2 leading-relaxed">{t.address}</dd>
              </div>
              <div className="border-t border-line pt-6">
                <dt className="eyebrow mb-2">{t.responseTime}</dt>
                <dd className="font-serif text-body text-ink-2 leading-relaxed">{t.responseTimeText}</dd>
              </div>
            </dl>
          </aside>

          <main className="lg:col-span-8 lg:col-start-5">
            <ContactForm locale={locale} />
          </main>
        </div>
      </Container>
    </>
  );
}
