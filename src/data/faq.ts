import type { Locale } from "@/lib/locale";

/**
 * Questions and answers. Every answer restates what the site's own pages
 * already say (For authors, Publishing services, the policies, Distribution)
 * and links to that page; nothing here adds a promise those pages do not
 * make. When a source page changes, change the answer with it.
 */
type T = Record<Locale, string>;

export interface FaqItem {
  id: string;
  q: T;
  a: T;
  /** The page the answer is taken from. */
  source: { href: string; label: T };
}

export interface FaqGroup {
  id: string;
  title: T;
  items: FaqItem[];
}

const forAuthors = { href: "/for-authors", label: { en: "Guidelines for authors", "zh-Hant": "作者投稿指南", "zh-Hans": "作者投稿指南" } };

export const faq: FaqGroup[] = [
  {
    id: "submitting",
    title: { en: "Submitting a book", "zh-Hant": "投稿", "zh-Hans": "投稿" },
    items: [
      {
        id: "what-we-publish",
        q: { en: "What kinds of book do you publish?", "zh-Hant": "貴社出版哪些類型的圖書？", "zh-Hans": "贵社出版哪些类型的图书？" },
        a: {
          en: "Original, editorially reviewed academic works in the humanities, social sciences, education and interdisciplinary fields: scholarly monographs, edited volumes, academic textbooks, research reports, conference proceedings, books based on doctoral dissertations, and interdisciplinary research books.",
          "zh-Hant": "人文學科、社會科學、教育及跨學科領域的原創學術著作，均經編輯審稿，包括學術專著、編著文集、學術教材、研究報告、會議論文集、博士學位論文修訂出版及跨學科研究專書。",
          "zh-Hans": "人文学科、社会科学、教育及跨学科领域的原创学术著作，均经编辑审稿，包括学术专著、编著文集、学术教材、研究报告、会议论文集、博士学位论文修订出版及跨学科研究专书。",
        },
        source: forAuthors,
      },
      {
        id: "how-to-submit",
        q: { en: "How do I submit a proposal?", "zh-Hant": "如何投稿？", "zh-Hans": "如何投稿？" },
        a: {
          en: "Email the books editorial office at books@panorama-sg.com with the book proposal (1,000–3,000 words), your CV, the table of contents, sample chapters or the full manuscript, a 200–400 word description, a statement of target readership, a statement of purpose and contribution, a declaration of originality, and any permissions for third-party material.",
          "zh-Hant": "請以電郵寄至圖書編輯部 books@panorama-sg.com，附上出版計劃書（1,000至3,000字）、學術履歷、目錄、樣章或完整書稿、200至400字內容簡介、目標讀者說明、出版目的與學術貢獻說明、原創性聲明，以及第三方材料的使用授權（如適用）。",
          "zh-Hans": "请以电子邮件发送至图书编辑部 books@panorama-sg.com，附上出版计划书（1,000至3,000字）、学术简历、目录、样章或完整书稿、200至400字内容简介、目标读者说明、出版目的与学术贡献说明、原创性声明，以及第三方材料的使用授权（如适用）。",
        },
        source: forAuthors,
      },
      {
        id: "length",
        q: { en: "How long should the manuscript be?", "zh-Hant": "書稿篇幅有甚麼要求？", "zh-Hans": "书稿篇幅有什么要求？" },
        a: {
          en: "Typically 60,000 to 120,000 words for a monograph, 80,000 to 150,000 for an edited volume and 20,000 to 60,000 for a research report. Specific lengths are agreed with the editorial office. Manuscripts are submitted as Word files (.docx) and follow one recognised citation style (APA 7, Chicago or MLA).",
          "zh-Hant": "學術專著一般為60,000至120,000字，編著文集為80,000至150,000字，研究報告為20,000至60,000字，具體篇幅與編輯部商定。書稿以 Word 檔案（.docx）提交，全書統一採用一種通行引文格式（APA 7、芝加哥或 MLA）。",
          "zh-Hans": "学术专著一般为60,000至120,000字，编著文集为80,000至150,000字，研究报告为20,000至60,000字，具体篇幅与编辑部商定。书稿以 Word 文件（.docx）提交，全书统一采用一种通行引文格式（APA 7、芝加哥或 MLA）。",
        },
        source: forAuthors,
      },
      {
        id: "series",
        q: { en: "Can my book appear in a series?", "zh-Hant": "書稿可以納入書系嗎？", "zh-Hans": "书稿可以纳入书系吗？" },
        a: {
          en: "Yes. A manuscript may be proposed for one of the seven series open to proposals or published as a standalone title under the Panorama Scholarly Books imprint. Whether it joins a series is decided during review.",
          "zh-Hant": "可以。書稿可申請納入七個接受投稿的書系之一，也可作為 Panorama Scholarly Books 品牌下的單行本出版；是否納入書系，於審稿過程中確定。",
          "zh-Hans": "可以。书稿可申请纳入七个接受投稿的书系之一，也可作为 Panorama Scholarly Books 品牌下的单行本出版；是否纳入书系，于审稿过程中确定。",
        },
        source: { href: "/book-series", label: { en: "Book series", "zh-Hant": "書系", "zh-Hans": "书系" } },
      },
    ],
  },
  {
    id: "review",
    title: { en: "Review and publication", "zh-Hant": "審稿與出版", "zh-Hans": "审稿与出版" },
    items: [
      {
        id: "how-long",
        q: { en: "How long until I hear back?", "zh-Hant": "多久會收到回覆？", "zh-Hans": "多久会收到回复？" },
        a: {
          en: "An initial response is normally issued within two to four weeks of receipt. Proposals that pass initial screening go on to detailed editorial evaluation, for which external expert review may be commissioned.",
          "zh-Hant": "編輯部一般於收稿後二至四週內作出初步回覆。通過初審的書稿進入編輯複審，必要時另請外部專家審閱。",
          "zh-Hans": "编辑部一般于收稿后二至四周内作出初步回复。通过初审的书稿进入编辑复审，必要时另请外部专家审阅。",
        },
        source: forAuthors,
      },
      {
        id: "decisions",
        q: { en: "What decisions can a proposal receive?", "zh-Hant": "審稿結論有哪幾種？", "zh-Hans": "审稿结论有哪几种？" },
        a: {
          en: "Accept; accept subject to revision; revise and resubmit; or decline. A fee quotation does not constitute acceptance for publication.",
          "zh-Hant": "接受、修改後接受、修改後重投，或不予接受。報價不代表書稿已獲接受出版。",
          "zh-Hans": "接受、修改后接受、修改后重投，或不予接受。报价不代表书稿已获接受出版。",
        },
        source: forAuthors,
      },
      {
        id: "fees",
        q: { en: "Are there publishing fees?", "zh-Hant": "出版需要付費嗎？", "zh-Hans": "出版需要付费吗？" },
        a: {
          en: "Yes. Accepted projects proceed to a written publishing agreement that sets out the services, fees and payment schedule. Packages, optional services and printing costs are listed on the Publishing services page; some items are quoted individually.",
          "zh-Hant": "需要。獲接受的項目將簽訂書面出版協議，列明服務內容、費用及付款安排。各出版方案、選配服務及印刷費用載於「出版服務」頁，部分項目單獨報價。",
          "zh-Hans": "需要。获接受的项目将签订书面出版协议，列明服务内容、费用及付款安排。各出版方案、选配服务及印刷费用载于“出版服务”页，部分项目单独报价。",
        },
        source: { href: "/publishing-services", label: { en: "Publishing services", "zh-Hant": "出版服務與費用", "zh-Hans": "出版服务与费用" } },
      },
      {
        id: "isbn",
        q: { en: "Who assigns the ISBN?", "zh-Hant": "書號由誰分配？", "zh-Hans": "书号由谁分配？" },
        a: {
          en: "The publisher, Panorama Scholarly Group Limited, assigns the ISBN once the publication format and bibliographic metadata are approved. Assigning an ISBN does not mean unfinished files have received final publication approval.",
          "zh-Hant": "由出版者 Panorama Scholarly Group Limited 於出版格式及書目元數據核准後分配。分配書號不代表未完成的檔案已獲最終出版核准。",
          "zh-Hans": "由出版者 Panorama Scholarly Group Limited 于出版格式及书目元数据核准后分配。分配书号不代表未完成的文件已获最终出版核准。",
        },
        source: forAuthors,
      },
    ],
  },
  {
    id: "rights",
    title: { en: "Copyright and open access", "zh-Hant": "版權與開放獲取", "zh-Hans": "版权与开放获取" },
    items: [
      {
        id: "copyright",
        q: { en: "Who holds the copyright?", "zh-Hant": "版權歸誰所有？", "zh-Hans": "版权归谁所有？" },
        a: {
          en: "Unless otherwise agreed in writing, the author keeps the copyright. The publishing agreement grants the publisher a licence to produce, distribute and make the work available in the agreed formats.",
          "zh-Hant": "除非另有書面協議，版權由作者保留。作者簽訂出版協議後，授予出版者於協議期間以約定格式製作、發行及提供該著作的權利。",
          "zh-Hans": "除非另有书面协议，版权由作者保留。作者签订出版协议后，授予出版者于协议期间以约定格式制作、发行及提供该著作的权利。",
        },
        source: { href: "/policies/copyright", label: { en: "Copyright and licensing", "zh-Hant": "版權與授權", "zh-Hans": "版权与授权" } },
      },
      {
        id: "open-access",
        q: { en: "Can my book be open access?", "zh-Hant": "可以開放獲取出版嗎？", "zh-Hans": "可以开放获取出版吗？" },
        a: {
          en: "Yes. Unless otherwise agreed, open-access titles use CC BY-NC-ND 4.0. Another Creative Commons licence (such as CC BY) should be discussed before the publishing agreement is signed.",
          "zh-Hant": "可以。除非另有協議，開放獲取書目採用 CC BY-NC-ND 4.0 授權；如擬採用其他創用CC授權（例如 CC BY），應於簽署出版協議前與出版者討論。",
          "zh-Hans": "可以。除非另有协议，开放获取书目采用 CC BY-NC-ND 4.0 许可；如拟采用其他知识共享许可（例如 CC BY），应于签署出版协议前与出版者讨论。",
        },
        source: { href: "/policies/open-access", label: { en: "Open access", "zh-Hant": "開放獲取", "zh-Hans": "开放获取" } },
      },
      {
        id: "reuse",
        q: { en: "How do I ask to reuse material from a book?", "zh-Hant": "如何申請轉載書中內容？", "zh-Hans": "如何申请转载书中内容？" },
        a: {
          en: "Write to books@panorama-sg.com with \"Rights and Permissions\" in the subject line. Where the author holds the copyright, the publisher passes the request on to them.",
          "zh-Hant": "請電郵至 books@panorama-sg.com，主旨註明「Rights and Permissions」。如版權由作者保留，出版者會將請求轉交作者。",
          "zh-Hans": "请发电子邮件至 books@panorama-sg.com，主题注明“Rights and Permissions”。如版权由作者保留，出版者会将请求转交作者。",
        },
        source: { href: "/policies/copyright", label: { en: "Copyright and licensing", "zh-Hant": "版權與授權", "zh-Hans": "版权与授权" } },
      },
    ],
  },
  {
    id: "orders",
    title: { en: "Orders and libraries", "zh-Hant": "訂購與圖書館", "zh-Hans": "订购与图书馆" },
    items: [
      {
        id: "buy",
        q: { en: "How can I obtain a copy?", "zh-Hant": "如何取得圖書？", "zh-Hans": "如何取得图书？" },
        a: {
          en: "Each book page shows the formats available and the action that applies, such as an order or copy request. For individual or institutional purchases, contact the Books Division at books@panorama-sg.com; invoices are issued on request.",
          "zh-Hant": "每本書的頁面列明可提供的版本及適用的取得方式（例如訂購或索取樣書）。個人或機構採購請聯絡圖書出版部 books@panorama-sg.com，可按要求開具發票。",
          "zh-Hans": "每本书的页面列明可提供的版本及适用的取得方式（例如订购或索取样书）。个人或机构采购请联系图书出版部 books@panorama-sg.com，可按要求开具发票。",
        },
        source: { href: "/distribution", label: { en: "Distribution", "zh-Hant": "發行與訂購", "zh-Hans": "发行与订购" } },
      },
      {
        id: "new-titles",
        q: { en: "How can I follow new titles?", "zh-Hant": "如何得知新書消息？", "zh-Hans": "如何得知新书消息？" },
        a: {
          en: "Subscribe to the new-titles RSS feed (/feed.xml) or the news RSS feed (/news/feed.xml) in any feed reader. Both update when a title or notice is added to the site.",
          "zh-Hant": "可用任何 RSS 閱讀器訂閱新書（/feed.xml）或新聞公告（/news/feed.xml），網站新增書目或公告時會自動更新。",
          "zh-Hans": "可用任何 RSS 阅读器订阅新书（/feed.xml）或新闻公告（/news/feed.xml），网站新增书目或公告时会自动更新。",
        },
        source: { href: "/news", label: { en: "News and notices", "zh-Hant": "新聞與公告", "zh-Hans": "新闻与公告" } },
      },
    ],
  },
];
