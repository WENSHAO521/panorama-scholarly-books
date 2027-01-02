"use client";

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import SpotlightGroup from "@/components/motion/Spotlight";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { localeHref, type Locale } from "@/lib/locale";

export const policies = [
  {
    href: "/policies/publishing-ethics",
    title: { en: "Publishing ethics", "zh-Hant": "出版倫理", "zh-Hans": "出版伦理" },
    desc: {
      en: "Standards of conduct for authors, editors, reviewers, and the publisher. Responsibilities and obligations of all parties in the publication process.",
      "zh-Hant": "作者、編者、審稿人及出版者之行為準則，以及出版過程中各方的責任與義務。",
      "zh-Hans": "作者、编者、审稿人及出版者的行为准则，以及出版过程中各方的责任与义务。",
    },
    updated: "2026",
  },
  {
    href: "/policies/authorship",
    title: { en: "Authorship and contributorship", "zh-Hant": "作者署名與貢獻", "zh-Hans": "作者署名与贡献" },
    desc: {
      en: "Criteria for authorship and editorship of published works. Acknowledgement of contributions and management of authorship disputes.",
      "zh-Hant": "已出版著作之作者及編者資格標準，貢獻之致謝，以及署名爭議之處理。",
      "zh-Hans": "已出版著作的作者及编者资格标准，贡献的致谢，以及署名争议的处理。",
    },
    updated: "2026",
  },
  {
    href: "/policies/plagiarism",
    title: { en: "Plagiarism and similarity check", "zh-Hant": "抄襲與相似度檢查", "zh-Hans": "抄袭与相似度检查" },
    desc: {
      en: "Policy on text similarity, self-plagiarism, and duplicate publication. Processes for identification and handling of plagiarism concerns.",
      "zh-Hant": "有關文字相似度、自我抄襲及重複出版之政策，以及識別與處理抄襲疑慮之流程。",
      "zh-Hans": "有关文字相似度、自我抄袭及重复出版的政策，以及识别与处理抄袭疑虑的流程。",
    },
    updated: "2026",
  },
  {
    href: "/policies/copyright",
    title: { en: "Copyright and licensing", "zh-Hant": "版權與授權", "zh-Hans": "版权与授权" },
    desc: {
      en: "Ownership of copyright in published works, licensing arrangements, and rights retained by authors.",
      "zh-Hant": "已出版著作之版權歸屬、授權安排，以及作者保留之權利。",
      "zh-Hans": "已出版著作的版权归属、授权安排，以及作者保留的权利。",
    },
    updated: "2026",
  },
  {
    href: "/policies/open-access",
    title: { en: "Open access books", "zh-Hant": "開放獲取圖書", "zh-Hans": "开放获取图书" },
    desc: {
      en: "Policy on open access publication, Creative Commons licensing, and conditions under which titles may be made freely available.",
      "zh-Hant": "有關開放獲取出版、創用CC授權，以及書目得以免費公開之條件的政策。",
      "zh-Hans": "有关开放获取出版、知识共享许可协议，以及书目得以免费公开的条件的政策。",
    },
    updated: "2026",
  },
  {
    href: "/policies/ai-use-policy",
    title: { en: "AI use policy", "zh-Hant": "人工智能使用政策", "zh-Hans": "人工智能使用政策" },
    desc: {
      en: "Policy on the use of artificial intelligence tools in the preparation of manuscripts submitted to Panorama Scholarly Books.",
      "zh-Hant": "有關投稿予 Panorama Scholarly Books 之書稿在撰寫過程中使用人工智能工具之政策。",
      "zh-Hans": "有关投稿至 Panorama Scholarly Books 的书稿在撰写过程中使用人工智能工具的政策。",
    },
    updated: "2026",
  },
];

const copy = {
  en: {
    eyebrow: "Policies",
    heading: "Publishing policies",
    subheading: "Panorama Scholarly Books is committed to responsible and transparent publishing. All policies apply to authors, editors, reviewers, and the publisher.",
    intro: "The following policies govern the submission, evaluation, production, and publication of works under the Panorama Scholarly Books imprint. Authors are required to familiarise themselves with these policies before submitting a proposal or manuscript.",
    updated: "Updated",
    readPolicy: "Read policy",
    contactPrefix: "For policy-related questions, complaints, or appeals, please contact the Books Division at",
    contactButton: "Contact us",
    contactSuffix: "Panorama Scholarly Books aims to respond to policy-related correspondence within 10 business days.",
  },
  "zh-Hant": {
    eyebrow: "政策",
    heading: "出版政策",
    subheading: "Panorama Scholarly Books 致力於負責任且透明的出版實踐。所有政策均適用於作者、編者、審稿人及出版者。",
    intro: "以下政策規範 Panorama Scholarly Books 品牌下著作之投稿、評估、製作與出版。作者於提交提案或書稿前，須熟悉這些政策。",
    updated: "更新於",
    readPolicy: "閱讀政策",
    contactPrefix: "如有政策相關問題、投訴或申訴，請聯絡圖書出版部，電郵",
    contactButton: "聯絡我們",
    contactSuffix: "Panorama Scholarly Books 致力於在10個工作天內回覆政策相關來函。",
  },
  "zh-Hans": {
    eyebrow: "政策",
    heading: "出版政策",
    subheading: "Panorama Scholarly Books 致力于负责任且透明的出版实践。所有政策均适用于作者、编者、审稿人及出版者。",
    intro: "以下政策规范 Panorama Scholarly Books 品牌下著作的投稿、评估、制作与出版。作者在提交提案或书稿前，须熟悉这些政策。",
    updated: "更新于",
    readPolicy: "阅读政策",
    contactPrefix: "如有政策相关问题、投诉或申诉，请联系图书出版部，电邮",
    contactButton: "联系我们",
    contactSuffix: "Panorama Scholarly Books 致力于在10个工作日内回复政策相关来函。",
  },
} as const;

export default function PoliciesPageClient({ locale }: { locale: Locale }) {
  const t = copy[locale];

  return (
    <>
      <PageHeader title={t.heading} lede={t.subheading} photo="picton-reading-room" />

      <Container>
        <p className="lede max-w-[44em] mb-10 lg:mb-14">{t.intro}</p>

        <SpotlightGroup as="ul" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {policies.map((policy) => (
            <li key={policy.href} className="grid">
              <Link href={localeHref(policy.href, locale)} className="spot group flex flex-col p-6 lg:p-8 md:min-h-64">
                <h2 className="type-h3 text-lead">{policy.title[locale]}</h2>
                <p className="text-ui text-ink-2 mt-3 mb-8 leading-[1.8]">{policy.desc[locale]}</p>
                <span className="mt-auto flex items-center justify-between gap-4">
                  <span className="link-arrow">{t.readPolicy}<ArrowRight size={14} aria-hidden="true" /></span>
                  <span className="meta">{t.updated} {policy.updated}</span>
                </span>
              </Link>
            </li>
          ))}
        </SpotlightGroup>

        <div className="border-t border-line mt-14 lg:mt-20 pt-8 flex flex-col md:flex-row md:items-center justify-between gap-x-10 gap-y-5">
          <div className="min-w-0">
            <p>
              {t.contactPrefix}{" "}
              <a href="mailto:books@panorama-sg.com?subject=Policy%20Inquiry" className="link">books@panorama-sg.com</a>
              {locale === "en" ? "." : "。"}
            </p>
            <p className="meta mt-1.5">{t.contactSuffix}</p>
          </div>
          <Link href={localeHref("/contact", locale)} className="btn btn-secondary shrink-0 self-start md:self-auto">{t.contactButton}</Link>
        </div>
      </Container>
    </>
  );
}
