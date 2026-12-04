"use client";

import Container from "@/components/Container";
import { type Locale } from "@/lib/locale";

const copy = {
  en: {
    eyebrow: "Distribution",
    heading: "Sales and distribution",
    subheading: "Current arrangements for the sale and distribution of Panorama Scholarly Books titles.",
    currentStatusHeading: "Current distribution arrangements",
    currentStatusIntro: "Panorama Scholarly Group Limited is gradually developing its book sales and distribution channels. Each eligible Panorama Scholarly Books title is provided with the following:",
    currentStatusItems: [
      "An official book page on the Panorama Scholarly Books website",
      "Publisher and bibliographic metadata (title, author, subject classification)",
      "ISBN information for the approved edition and product format",
      "Digital archiving and publisher publication records",
    ],
    currentStatusNote: "Distribution to commercial retailers, library networks, and open access platforms is available as an optional service for eligible titles. Please contact the Books Division to discuss distribution options for your title.",
    directOrderHeading: "Direct order and purchase inquiries",
    directOrderBody: "For individual copy requests, institutional purchase inquiries, or questions about obtaining specific titles, please contact the Books Division directly.",
    booksDepartment: "Books Division",
    orderInquiry: "Order inquiry",
    podHeading: "Print-on-demand",
    podBody1: "Print-on-demand (POD) fulfillment is available for selected titles where arrangements have been established with a POD service provider. Where POD is available for a title, this will be noted on the individual book page.",
    podBody2: "Authors and publishers interested in enabling POD for their titles should contact the Books Division to discuss eligibility and setup requirements.",
    ebookHeading: "eBook distribution",
    ebookBody1: "eBook distribution through platforms such as Google Play Books and other channels is under development for eligible titles. Where eBook access is available, it will be listed on the individual book page.",
    ebookBody2: "Authors who have produced a digital edition (PDF, EPUB) may inquire about eBook distribution as an optional service.",
    institutionalHeading: "Institutional purchase inquiries",
    institutionalBody: "Libraries, universities, research institutes, and other institutions wishing to acquire Panorama Scholarly Books titles should contact the Books Division. Institutional purchase orders are accepted and invoices issued on request.",
    institutionalSubmit: "Submit an institutional purchase inquiry",
    futureHeading: "Future distribution channels",
    futureIntro: "Panorama Scholarly Group is working toward broader distribution arrangements that may include the following channels:",
    futureItems: [
      "Amazon (print and Kindle)",
      "Google Play Books",
      "IngramSpark",
      "VLB (Verzeichnis lieferbarer Bücher)",
      "JSTOR Books",
      "Library network catalogues",
      "Open access repositories",
    ],
    noticeHeading: "Important notice",
    noticeP1: "Commercial retailer distribution, print-on-demand, eBook-platform distribution, library supply, and third-party metadata services are optional and are not included in standard publishing packages unless expressly stated in writing. Availability of a distribution service depends on the title, publication format, territorial rights, technical files, platform requirements, and third-party approval.",
    noticeP2: "Panorama Scholarly Books does not guarantee bookstore placement, platform acceptance, library acquisition, sales volume, ranking, indexing, reviews, citations, or commercial performance.",
  },
  "zh-Hant": {
    eyebrow: "發行",
    heading: "銷售與發行",
    subheading: "Panorama Scholarly Books 書目銷售與發行的現行安排。",
    currentStatusHeading: "現行發行安排",
    currentStatusIntro: "Panorama Scholarly Group Limited 正逐步發展其圖書銷售與發行渠道。凡符合條件的 Panorama Scholarly Books 書目均設有以下項目：",
    currentStatusItems: [
      "Panorama Scholarly Books 網站上的官方圖書頁面",
      "出版者及書目元數據（書名、作者、學科分類）",
      "對應核准版次及出版形式的 ISBN 資訊",
      "數碼存檔與出版紀錄",
    ],
    currentStatusNote: "對符合資格的書目，發行至商業零售通路、圖書館網絡及開放獲取平台屬選用服務。請聯絡圖書出版部諮詢您書目的發行選項。",
    directOrderHeading: "直接訂購與採購諮詢",
    directOrderBody: "如需索取個別樣書、機構採購諮詢，或詢問取得特定書目之方式，請直接聯絡圖書出版部。",
    booksDepartment: "圖書出版部",
    orderInquiry: "訂購諮詢",
    podHeading: "按需印刷",
    podBody1: "已與按需印刷（POD）服務供應商建立合作安排的特定書目，可提供按需印刷服務。若某書目提供按需印刷，將於該書目的個別頁面標明。",
    podBody2: "有意為其書目啟用按需印刷的作者及出版方，請聯絡圖書出版部諮詢資格及設置需求。",
    ebookHeading: "電子書發行",
    ebookBody1: "透過 Google Play Books 等平台的電子書發行渠道正為符合資格的書目籌備中。若某書目已提供電子書取得渠道，將列於該書目的個別頁面。",
    ebookBody2: "已製作數碼版本（PDF、EPUB）的作者，可諮詢將其書目納入電子書發行的選用服務。",
    institutionalHeading: "機構採購諮詢",
    institutionalBody: "圖書館、大學、研究機構及其他有意採購 Panorama Scholarly Books 書目的機構，請聯絡圖書出版部。本社受理機構採購，並可按要求開具發票。",
    institutionalSubmit: "提交機構採購諮詢",
    futureHeading: "未來發行渠道",
    futureIntro: "Panorama Scholarly Group 正致力擴展發行安排，可能涵蓋以下渠道：",
    futureItems: [
      "Amazon（紙本及 Kindle）",
      "Google Play Books",
      "IngramSpark",
      "VLB（德國在版圖書目錄）",
      "JSTOR Books",
      "圖書館網絡目錄",
      "開放獲取知識庫",
    ],
    noticeHeading: "重要須知",
    noticeP1: "商業零售發行、按需印刷、電子書平台發行、圖書館供應及第三方元數據服務均屬選用服務，除非書面另有明確說明，否則不包含於標準出版方案內。發行服務的可提供性取決於書目本身、出版格式、地域版權、技術檔案、平台要求及第三方核准。",
    noticeP2: "Panorama Scholarly Books 並不保證書店上架、平台接受、圖書館採購、銷售量、排名、索引收錄、書評、引用次數或商業表現。",
  },
  "zh-Hans": {
    eyebrow: "发行",
    heading: "销售与发行",
    subheading: "Panorama Scholarly Books 书目销售与发行的现行安排。",
    currentStatusHeading: "现行发行安排",
    currentStatusIntro: "Panorama Scholarly Group Limited 正逐步发展其图书销售与发行渠道。凡符合条件的 Panorama Scholarly Books 书目均设有以下项目：",
    currentStatusItems: [
      "Panorama Scholarly Books 网站上的官方图书页面",
      "出版者及书目元数据（书名、作者、学科分类）",
      "对应核准版次及出版形式的 ISBN 信息",
      "数字化存档与出版记录",
    ],
    currentStatusNote: "对符合资格的书目，发行至商业零售渠道、图书馆网络及开放获取平台属可选服务。请联系图书出版部咨询您书目的发行选项。",
    directOrderHeading: "直接订购与采购咨询",
    directOrderBody: "如需索取个别样书、机构采购咨询，或询问获取特定书目的方式，请直接联系图书出版部。",
    booksDepartment: "图书出版部",
    orderInquiry: "订购咨询",
    podHeading: "按需印刷",
    podBody1: "已与按需印刷（POD）服务供应商建立合作安排的特定书目，可提供按需印刷服务。若某书目提供按需印刷，将在该书目的详情页面标明。",
    podBody2: "有意为其书目启用按需印刷的作者及出版方，请联系图书出版部咨询资格及设置要求。",
    ebookHeading: "电子书发行",
    ebookBody1: "通过 Google Play Books 等平台的电子书发行渠道正为符合资格的书目筹备中。若某书目已提供电子书获取渠道，将列于该书目的详情页面。",
    ebookBody2: "已制作数字版本（PDF、EPUB）的作者，可咨询将其书目纳入电子书发行的可选服务。",
    institutionalHeading: "机构采购咨询",
    institutionalBody: "图书馆、大学、研究机构及其他有意采购 Panorama Scholarly Books 书目的机构，请联系图书出版部。本社受理机构采购，并可按要求开具发票。",
    institutionalSubmit: "提交机构采购咨询",
    futureHeading: "未来发行渠道",
    futureIntro: "Panorama Scholarly Group 正致力于扩展发行安排，可能涵盖以下渠道：",
    futureItems: [
      "Amazon（纸质版及 Kindle）",
      "Google Play Books",
      "IngramSpark",
      "VLB（德国在版图书目录）",
      "JSTOR Books",
      "图书馆网络目录",
      "开放获取知识库",
    ],
    noticeHeading: "重要须知",
    noticeP1: "商业零售发行、按需印刷、电子书平台发行、图书馆供应及第三方元数据服务均属可选服务，除非书面另有明确说明，否则不包含在标准出版方案内。发行服务的可提供性取决于书目本身、出版格式、地域版权、技术文件、平台要求及第三方核准。",
    noticeP2: "Panorama Scholarly Books 并不保证书店上架、平台接受、图书馆采购、销售量、排名、索引收录、书评、引用次数或商业表现。",
  },
} as const;

export default function DistributionPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];

  return (
    <>
      {/* Page header */}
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

      <Container narrow>
        <div className="py-12 lg:py-16">

          {/* Current status */}
          <section className="mb-14">
            <h2 className="type-h2 mb-6">
              {t.currentStatusHeading}
            </h2>
            <div className="border border-line p-6 md:p-8 mb-6 rounded-lg">
              <p className="font-serif text-body text-ink-2 leading-relaxed mb-4">
                {t.currentStatusIntro}
              </p>
              <ul className="flex flex-col gap-2">
                {t.currentStatusItems.map((item) => (
                  <li key={item} className="font-serif text-body text-ink-2 flex gap-3 border-b border-line-soft pb-2.5 last:border-0">
                    <span className="mt-[0.8em] h-px w-3 bg-accent shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="font-serif text-body text-ink-2 leading-relaxed">
              {t.currentStatusNote}
            </p>
          </section>

          <div className="w-full h-px bg-line mb-14" />

          {/* Direct order */}
          <section className="mb-14">
            <h2 className="type-h2 mb-6">
              {t.directOrderHeading}
            </h2>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-6">
              {t.directOrderBody}
            </p>
            <div className="border border-line p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg">
              <div>
                <p className="font-serif text-body text-ink-2 mb-1">{t.booksDepartment}</p>
                <a
                  href="mailto:books@panorama-sg.com?subject=Book Order Inquiry"
                  className="font-serif text-body text-ink hover:text-seal transition-colors"
                >
                  books@panorama-sg.com
                </a>
              </div>
              <a
                href="mailto:books@panorama-sg.com?subject=Book Order Inquiry"
                className="btn btn-secondary shrink-0 text-center"
              >
                {t.orderInquiry}
              </a>
            </div>
          </section>

          <div className="w-full h-px bg-line mb-14" />

          {/* POD */}
          <section className="mb-14">
            <h2 className="type-h2 mb-6">
              {t.podHeading}
            </h2>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-4">
              {t.podBody1}
            </p>
            <p className="font-serif text-body text-ink-2 leading-relaxed">
              {t.podBody2}
            </p>
          </section>

          <div className="w-full h-px bg-line mb-14" />

          {/* eBook */}
          <section className="mb-14">
            <h2 className="type-h2 mb-6">
              {t.ebookHeading}
            </h2>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-4">
              {t.ebookBody1}
            </p>
            <p className="font-serif text-body text-ink-2 leading-relaxed">
              {t.ebookBody2}
            </p>
          </section>

          <div className="w-full h-px bg-line mb-14" />

          {/* Institutional */}
          <section className="mb-14">
            <h2 className="type-h2 mb-6">
              {t.institutionalHeading}
            </h2>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-6">
              {t.institutionalBody}
            </p>
            <a
              href="mailto:books@panorama-sg.com?subject=Institutional Purchase Inquiry"
              className="link-arrow"
            >
              {t.institutionalSubmit}
            </a>
          </section>

          <div className="w-full h-px bg-line mb-14" />

          {/* Future channels */}
          <section className="mb-14">
            <h2 className="type-h2 mb-6">
              {t.futureHeading}
            </h2>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-4">
              {t.futureIntro}
            </p>
            <ul className="flex flex-col gap-2">
              {t.futureItems.map((item) => (
                <li key={item} className="font-serif text-body text-ink-2 flex gap-3 border-b border-line-soft pb-2.5 last:border-0">
                  <span className="mt-[0.8em] h-px w-3 bg-accent shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Disclaimer */}
          <div className="border border-line bg-stone-soft p-6 md:p-8 rounded-lg">
            <p className="eyebrow mb-4">
              {t.noticeHeading}
            </p>
            <p className="font-serif text-body text-ink-2 leading-relaxed mb-3">
              {t.noticeP1}
            </p>
            <p className="font-serif text-body text-ink-2 leading-relaxed">
              {t.noticeP2}
            </p>
          </div>

        </div>
      </Container>
    </>
  );
}
