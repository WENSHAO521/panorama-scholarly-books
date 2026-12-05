"use client";

import Container from "@/components/Container";
import PageHeader, { Photo } from "@/components/PageHeader";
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
    ebookBody1: "Panorama Scholarly Group has joined the Google Play Books Partner Center. Eligible titles with a digital edition can be distributed through Google Play Books, decided title by title according to its rights and the publisher's decision; other eBook channels are under development. Where a title is available on a platform, it is listed on the individual book page.",
    ebookBody2: "Authors who have produced a digital edition (PDF, EPUB) may inquire about eBook distribution as an optional service.",
    institutionalHeading: "Institutional purchase inquiries",
    institutionalBody: "Libraries, universities, research institutes, and other institutions wishing to acquire Panorama Scholarly Books titles should contact the Books Division. Institutional purchase orders are accepted and invoices issued on request.",
    institutionalSubmit: "Submit an institutional purchase inquiry",
    futureHeading: "Future distribution channels",
    futureIntro: "Panorama Scholarly Group is working toward broader distribution arrangements that may include the following channels:",
    futureItems: [
      "Amazon (print and Kindle)",
      "IngramSpark",
      "VLB (Verzeichnis lieferbarer Bücher)",
      "JSTOR Books",
      "Library network catalogues",
      "Open access repositories",
    ],
    onThisPage: "On this page",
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
    ebookBody1: "Panorama Scholarly Group 已加入 Google Play 圖書合作夥伴中心。具備數碼版本的合資格書目，可按各書的版權安排及出版社決定，逐本經 Google Play Books 發行；其他電子書平台仍在籌備中。若某書目已在平台上提供，將列於該書目的個別頁面。",
    ebookBody2: "已製作數碼版本（PDF、EPUB）的作者，可諮詢將其書目納入電子書發行的選用服務。",
    institutionalHeading: "機構採購諮詢",
    institutionalBody: "圖書館、大學、研究機構及其他有意採購 Panorama Scholarly Books 書目的機構，請聯絡圖書出版部。本社受理機構採購，並可按要求開具發票。",
    institutionalSubmit: "提交機構採購諮詢",
    futureHeading: "未來發行渠道",
    futureIntro: "Panorama Scholarly Group 正致力擴展發行安排，可能涵蓋以下渠道：",
    futureItems: [
      "Amazon（紙本及 Kindle）",
      "IngramSpark",
      "VLB（德國在版圖書目錄）",
      "JSTOR Books",
      "圖書館網絡目錄",
      "開放獲取知識庫",
    ],
    onThisPage: "本頁內容",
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
    ebookBody1: "Panorama Scholarly Group 已加入 Google Play 图书合作伙伴中心。具备数字版本的合资格书目，可按各书的版权安排及出版社决定，逐本经 Google Play Books 发行；其他电子书平台仍在筹备中。若某书目已在平台上提供，将列于该书目的详情页面。",
    ebookBody2: "已制作数字版本（PDF、EPUB）的作者，可咨询将其书目纳入电子书发行的可选服务。",
    institutionalHeading: "机构采购咨询",
    institutionalBody: "图书馆、大学、研究机构及其他有意采购 Panorama Scholarly Books 书目的机构，请联系图书出版部。本社受理机构采购，并可按要求开具发票。",
    institutionalSubmit: "提交机构采购咨询",
    futureHeading: "未来发行渠道",
    futureIntro: "Panorama Scholarly Group 正致力于扩展发行安排，可能涵盖以下渠道：",
    futureItems: [
      "Amazon（纸质版及 Kindle）",
      "IngramSpark",
      "VLB（德国在版图书目录）",
      "JSTOR Books",
      "图书馆网络目录",
      "开放获取知识库",
    ],
    onThisPage: "本页内容",
    noticeHeading: "重要须知",
    noticeP1: "商业零售发行、按需印刷、电子书平台发行、图书馆供应及第三方元数据服务均属可选服务，除非书面另有明确说明，否则不包含在标准出版方案内。发行服务的可提供性取决于书目本身、出版格式、地域版权、技术文件、平台要求及第三方核准。",
    noticeP2: "Panorama Scholarly Books 并不保证书店上架、平台接受、图书馆采购、销售量、排名、索引收录、书评、引用次数或商业表现。",
  },
} as const;

const h2 = "type-h2 mb-6 scroll-mt-24";
const para = "text-body text-ink-2 leading-relaxed";

function RuledList({ items }: { items: readonly string[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item} className={`${para} border-b border-line py-3`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function DistributionPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const sections = [
    { id: "current", label: t.currentStatusHeading },
    { id: "order", label: t.directOrderHeading },
    { id: "pod", label: t.podHeading },
    { id: "ebook", label: t.ebookHeading },
    { id: "institutional", label: t.institutionalHeading },
    { id: "future", label: t.futureHeading },
    { id: "notice", label: t.noticeHeading },
  ];

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.heading} lede={t.subheading} aside={<Photo name="finland-shelves" ratio="4 / 3" priority />} />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 pt-6 pb-8 lg:pt-10">
          <aside className="lg:col-span-3 mb-12 lg:mb-0">
            <div className="sticky top-24 p-5 rounded-[var(--radius-lg)] bg-surface border border-line-soft">
              <p className="eyebrow mb-4">{t.onThisPage}</p>
              <ul className="flex flex-col gap-2">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-body text-ink-2 hover:text-seal transition-colors">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line mt-8 pt-8">
                <p className="font-sans text-meta text-ink-3 mb-1">{t.booksDepartment}</p>
                <a href="mailto:books@panorama-sg.com?subject=Book Order Inquiry" className="link text-body block mb-4 break-all">
                  books@panorama-sg.com
                </a>
                <a href="mailto:books@panorama-sg.com?subject=Book Order Inquiry" className="btn btn-primary">
                  {t.orderInquiry}
                </a>
              </div>
            </div>
          </aside>

          <main className="lg:col-span-8 lg:col-start-5 flex flex-col gap-14 lg:gap-16">
            <section>
              <h2 id="current" className={h2}>{t.currentStatusHeading}</h2>
              <p className={`${para} mb-6`}>{t.currentStatusIntro}</p>
              <div className="mb-6"><RuledList items={t.currentStatusItems} /></div>
              <p className={para}>{t.currentStatusNote}</p>
            </section>

            <section>
              <h2 id="order" className={h2}>{t.directOrderHeading}</h2>
              <p className={`${para} mb-6`}>{t.directOrderBody}</p>
              <div className="rounded-[var(--radius-lg)] bg-stone-soft p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-meta text-ink-3 mb-1">{t.booksDepartment}</p>
                  <a href="mailto:books@panorama-sg.com?subject=Book Order Inquiry" className="link font-serif text-lead break-all">
                    books@panorama-sg.com
                  </a>
                </div>
                <a href="mailto:books@panorama-sg.com?subject=Book Order Inquiry" className="btn btn-primary shrink-0 text-center">
                  {t.orderInquiry}
                </a>
              </div>
            </section>

            <section>
              <h2 id="pod" className={h2}>{t.podHeading}</h2>
              <p className={`${para} mb-4`}>{t.podBody1}</p>
              <p className={para}>{t.podBody2}</p>
            </section>

            <section>
              <h2 id="ebook" className={h2}>{t.ebookHeading}</h2>
              <p className={`${para} mb-4`}>{t.ebookBody1}</p>
              <p className={para}>{t.ebookBody2}</p>
            </section>

            <section>
              <h2 id="institutional" className={h2}>{t.institutionalHeading}</h2>
              <p className={`${para} mb-6`}>{t.institutionalBody}</p>
              <a href="mailto:books@panorama-sg.com?subject=Institutional Purchase Inquiry" className="btn btn-secondary">
                {t.institutionalSubmit}
              </a>
            </section>

            <section>
              <h2 id="future" className={h2}>{t.futureHeading}</h2>
              <p className={`${para} mb-6`}>{t.futureIntro}</p>
              <RuledList items={t.futureItems} />
            </section>

            <section id="notice" className="rounded-[var(--radius-lg)] bg-stone-soft p-6 md:p-8 scroll-mt-6">
              <h2 className="font-serif text-h4 text-ink font-semibold mb-4">{t.noticeHeading}</h2>
              <p className={`${para} mb-3`}>{t.noticeP1}</p>
              <p className={para}>{t.noticeP2}</p>
            </section>
          </main>
        </div>
      </Container>
    </>
  );
}
