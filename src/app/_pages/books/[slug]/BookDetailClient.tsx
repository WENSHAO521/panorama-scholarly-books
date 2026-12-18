"use client";

import Link from "next/link";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import BookCover from "@/components/BookCover";
import ShareButton from "@/components/ShareButton";
import BookCard, { volumeCountLabel } from "@/components/BookCard";
import CoverSwitcher from "@/components/CoverSwitcher";
import CoverZoom from "@/components/CoverZoom";
import TableOfContents from "@/components/TableOfContents";
import CiteBlock from "@/components/CiteBlock";
import Monogram from "@/components/Monogram";
import { ArrowSquareOut, DownloadSimple, EnvelopeSimple, Quotes } from "@phosphor-icons/react/dist/ssr";
import type { Book } from "@/data/books";
import { bookLangTag, getBookBySlug, getBookSeriesId, getRelatedBooks, getSetVolumes, nameRomanizations } from "@/data/books";
import { getSeries } from "@/data/series";
import { authorSlugForName } from "@/data/authors";
import { pickLocale, localeHref, type Locale } from "@/lib/locale";
import { availabilityName, formatName } from "@/lib/publicationLabels";
import { bookTypeLabel, statusLabel, metadataFieldLabel, commonLabel, licenseLabel, subjectLabel } from "@/lib/i18nLabels";
import { apaCitation, bibtexCitation, psgCitation, risCitation } from "@/lib/citation";
import { getBookPageModel, getVolumeNav } from "@/lib/catalogue";
import type { ActionKind, PublicationAction } from "@/domain/publishing/availability";

const formatLabels: Record<string, { zhHant: string; zhHans: string }> = {
  Hardcover: { zhHant: "精裝本", zhHans: "精装本" },
  Paperback: { zhHant: "平裝本", zhHans: "平装本" },
  "PDF eBook": { zhHant: "PDF 電子書", zhHans: "PDF 电子书" },
  "Open Access": { zhHant: "開放獲取", zhHans: "开放获取" },
  EPUB: { zhHant: "EPUB", zhHans: "EPUB" },
};

const languageLabels: Record<string, { zhHant: string; zhHans: string }> = {
  English: { zhHant: "英文", zhHans: "英文" },
  "Chinese (Simplified)": { zhHant: "簡體中文", zhHans: "简体中文" },
  "Chinese (Traditional)": { zhHant: "繁體中文", zhHans: "繁体中文" },
};

function formatLabel(key: string, locale: Locale) {
  if (locale === "zh-Hant") return formatLabels[key]?.zhHant ?? key;
  if (locale === "zh-Hans") return formatLabels[key]?.zhHans ?? key;
  return key;
}

function languageLabel(key: string, locale: Locale) {
  if (locale === "zh-Hant") return languageLabels[key]?.zhHant ?? key;
  if (locale === "zh-Hans") return languageLabels[key]?.zhHans ?? key;
  return key;
}

const copy = {
  en: {
    overview: "Overview",
    editionsAccess: "Editions & access",
    edition: "Edition",
    volumesHeading: "Volumes",
    completeSet: "Complete set",
    volumeSwitch: "Choose a volume",
    coverSwitch: "Show the cover of",
    viewVolume: "View this volume",
    rightsPermissions: "Rights & permissions",
    coverOf: "Cover of ",
    books: "Books",
    breadcrumb: "Breadcrumb",
    onThisPage: "On this page",
    description: "Description",
    publicationDetails: "Publication details",
    citeThisBook: "Cite this book",
    related: "Related publications",
    accessHeading: "Formats & access",
    restrictedAccess: "Not for sale. This title circulates on a restricted, non-commercial basis; copies may be requested from the Books Division.",
    openAccessNote: "Open access under CC BY-NC-ND 4.0.",
    rightsNote: "Available through order and institutional inquiries.",
    forthcomingNote: "Forthcoming. Ordering details will be announced on publication.",
    downloadPdf: "Download PDF",
    downloadEpub: "Download EPUB",
    readMore: "Read the full description",
    published: "Published",
    expected: "Expected",
    and: "and",
    backToBooks: "Back to books",
    forthcoming: "Forthcoming",
    notForSale: "Not for sale. Restricted, non-commercial circulation only.",
    requestCopy: "Request a copy",
    orderInquiry: "Order inquiry",
    institutionalInquiry: "Institutional purchase inquiry",
    requestSample: "Request sample chapter",
    buy: "Buy",
    preorder: "Pre-order",
    stockInquiry: "Availability enquiry",
    publicationInquiry: "Publication enquiry",
    bookDescription: "Book description",
    tableOfContents: "Table of contents",
    aboutAuthor: "About the author",
    aboutEditors: "About the editors",
    howToCite: "How to cite",
    psgFormat: "PSG format",
    copyrightLicensing: "Copyright and licensing",
    ccTitle: "Creative Commons Attribution–NonCommercial–NoDerivatives 4.0 International",
    ccSub: "CC BY-NC-ND 4.0 · open access",
    ccBody:
      "This work is published open access under the Creative Commons CC BY-NC-ND 4.0 licence. You are free to share and redistribute this material in any medium or format for non-commercial purposes, provided you give appropriate credit to the author(s) and publisher, and do not modify or adapt the work.",
    viewLicence: "View licence terms",
    allRightsReserved: "All rights reserved.",
    restrictedBody:
      "This title is published by Panorama Scholarly Group Limited for restricted, non-commercial circulation only. It is not for sale and is not made available to the general public. Reproduction, distribution, or transmission in any form or by any means — electronic, mechanical, photocopying, recording, or otherwise — requires the prior written permission of the publisher.",
    defaultBody:
      "Published by Panorama Scholarly Group Limited. No part of this publication may be reproduced, stored in a retrieval system, or transmitted in any form or by any means — electronic, mechanical, photocopying, recording, or otherwise — without the prior written permission of the publisher.",
    copyrightPolicy: "Copyright and licensing policy",
  },
  "zh-Hant": {
    overview: "內容簡介",
    editionsAccess: "版次與取得方式",
    edition: "版次",
    volumesHeading: "分冊",
    completeSet: "整套",
    volumeSwitch: "選擇分冊",
    coverSwitch: "顯示封面",
    viewVolume: "查看本冊",
    rightsPermissions: "版權與授權",
    coverOf: "",
    books: "書目",
    breadcrumb: "導覽路徑",
    onThisPage: "本頁內容",
    description: "內容簡介",
    publicationDetails: "出版資訊",
    citeThisBook: "引用本書",
    related: "相關出版品",
    accessHeading: "版本與取得方式",
    restrictedAccess: "非賣品。本書僅作限量、非商業性流通，可向圖書出版部來信索取。",
    openAccessNote: "依 CC BY-NC-ND 4.0 授權開放獲取。",
    rightsNote: "可透過訂購諮詢或機構採購諮詢取得。",
    forthcomingNote: "即將出版。訂購資訊將於出版時公布。",
    downloadPdf: "下載 PDF",
    downloadEpub: "下載 EPUB",
    readMore: "閱讀完整簡介",
    published: "出版",
    expected: "預計出版",
    and: "及",
    backToBooks: "返回書目",
    forthcoming: "即將出版",
    notForSale: "非賣品，僅限非商業性限量流通。",
    requestCopy: "索取樣書",
    orderInquiry: "訂購諮詢",
    institutionalInquiry: "機構採購諮詢",
    requestSample: "索取樣章",
    buy: "購買",
    preorder: "預訂",
    stockInquiry: "到貨諮詢",
    publicationInquiry: "出版諮詢",
    bookDescription: "內容簡介",
    tableOfContents: "目錄",
    aboutAuthor: "作者簡介",
    aboutEditors: "主編簡介",
    howToCite: "引用格式",
    psgFormat: "PSG 格式",
    copyrightLicensing: "版權與授權",
    ccTitle: "創用CC 姓名標示－非商業性－禁止改作 4.0 國際授權",
    ccSub: "CC BY-NC-ND 4.0 · 開放獲取",
    ccBody:
      "本著作依創用CC「姓名標示－非商業性－禁止改作」4.0國際授權條款以開放獲取方式出版。您可自由於任何媒介或格式分享及重製本著作，作非商業性用途，惟須註明作者與出版者，並不得修改或改作本著作。",
    viewLicence: "查看授權條款",
    allRightsReserved: "版權所有。",
    restrictedBody:
      "本著作由 Panorama Scholarly Group Limited 出版，僅供限量、非商業性流通，非賣品，不對外公開發售。任何形式或方式之重製、散布或傳播——包括電子、機械、影印、錄音或其他方式——均須事先取得出版者書面許可。",
    defaultBody:
      "本著作由 Panorama Scholarly Group Limited 出版。未經出版者事先書面許可，不得以任何形式或方式（包括電子、機械、影印、錄音或其他方式）重製、存入檢索系統或傳播本著作之任何部分。",
    copyrightPolicy: "版權與授權政策",
  },
  "zh-Hans": {
    overview: "内容简介",
    editionsAccess: "版次与获取方式",
    edition: "版次",
    volumesHeading: "分册",
    completeSet: "整套",
    volumeSwitch: "选择分册",
    coverSwitch: "显示封面",
    viewVolume: "查看本册",
    rightsPermissions: "版权与授权",
    coverOf: "",
    books: "书目",
    breadcrumb: "导航路径",
    onThisPage: "本页内容",
    description: "内容简介",
    publicationDetails: "出版信息",
    citeThisBook: "引用本书",
    related: "相关出版物",
    accessHeading: "版本与获取方式",
    restrictedAccess: "非卖品。本书仅作限量、非商业性流通，可向图书出版部来信索取。",
    openAccessNote: "依据 CC BY-NC-ND 4.0 许可开放获取。",
    rightsNote: "可通过订购咨询或机构采购咨询获取。",
    forthcomingNote: "即将出版。订购信息将于出版时公布。",
    downloadPdf: "下载 PDF",
    downloadEpub: "下载 EPUB",
    readMore: "阅读完整简介",
    published: "出版",
    expected: "预计出版",
    and: "及",
    backToBooks: "返回书目",
    forthcoming: "即将出版",
    notForSale: "非卖品，仅限非商业性限量流通。",
    requestCopy: "索取样书",
    orderInquiry: "订购咨询",
    institutionalInquiry: "机构采购咨询",
    requestSample: "索取样章",
    buy: "购买",
    preorder: "预订",
    stockInquiry: "到货咨询",
    publicationInquiry: "出版咨询",
    bookDescription: "内容简介",
    tableOfContents: "目录",
    aboutAuthor: "作者简介",
    aboutEditors: "主编简介",
    howToCite: "引用格式",
    psgFormat: "PSG 格式",
    copyrightLicensing: "版权与授权",
    ccTitle: "知识共享 署名-非商业性使用-禁止演绎 4.0 国际许可协议",
    ccSub: "CC BY-NC-ND 4.0 · 开放获取",
    ccBody:
      "本作品依据知识共享\"署名-非商业性使用-禁止演绎\"4.0国际许可协议以开放获取方式出版。您可自由在任何媒介或格式下分享和复制本作品，用于非商业性目的，但须注明作者与出版者，且不得修改或演绎本作品。",
    viewLicence: "查看许可条款",
    allRightsReserved: "版权所有。",
    restrictedBody:
      "本作品由 Panorama Scholarly Group Limited 出版，仅供限量、非商业性流通，非卖品，不对外公开发售。任何形式或方式的复制、散布或传播——包括电子、机械、影印、录音或其他方式——均须事先取得出版者书面许可。",
    defaultBody:
      "本作品由 Panorama Scholarly Group Limited 出版。未经出版者事先书面许可，不得以任何形式或方式（包括电子、机械、影印、录音或其他方式）复制、存入检索系统或传播本作品的任何部分。",
    copyrightPolicy: "版权与授权政策",
  },
} as const;

function firstSentences(text: string, max = 280): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("。"));
  return end > 80 ? text.slice(0, end + 1) : `${cut.trimEnd()}…`;
}

const sections = ["description", "volumes", "contents", "contributors", "details", "rights", "cite", "related"] as const;
type SectionId = (typeof sections)[number];

const FORMAT_KEY: Record<string, string> = { pdf: "PDF eBook", epub: "EPUB", hardcover: "Hardcover", paperback: "Paperback", other: "Other" };

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={`h-${id}`} className="type-h2 mb-6">{children}</h2>;
}

/** Label/value list used for facts in the overview and per volume. */
function Facts({ items, className = "" }: { items: [string, React.ReactNode][]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <dl className={`grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5 ${className}`}>
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="meta">{label}</dt>
          <dd className="font-sans text-ui text-ink mt-0.5 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function BookDetailClient({ book, locale }: { book: Book; locale: Locale }) {
  const t = copy[locale];
  const model = getBookPageModel(book.slug);
  const actions = model?.actions;
  const nav = getVolumeNav(book.slug);
  const isSet = !!book.volumeSlugs?.length;
  const setVolumes = isSet ? getSetVolumes(book) : [];
  const setBook = nav?.setSlug && !isSet ? getBookBySlug(nav.setSlug) : undefined;
  const isForthcoming = book.status === "Forthcoming";
  const en = locale === "en";
  const credit = book.isEdited
    ? book.editors.join(en ? ", " : "、") + (en ? (book.editors.length === 1 ? " (Ed.)" : " (Eds.)") : locale === "zh-Hans" ? "（主编）" : "（主編）")
    : book.authors.join(en ? ", " : "、");
  const citationPSG = psgCitation(book);
  const actionLabel = (a: PublicationAction): string => {
    const labels: Record<ActionKind, string> = {
      download: a.format === "epub" ? t.downloadEpub : t.downloadPdf,
      buy: `${t.buy}${a.format ? ` · ${formatLabel(FORMAT_KEY[a.format], locale)}` : ""}`,
      preorder: t.preorder,
      "request-copy": t.requestCopy,
      "order-inquiry": t.orderInquiry,
      "stock-inquiry": t.stockInquiry,
      "publication-inquiry": t.publicationInquiry,
      "sample-chapter": t.requestSample,
      cite: t.citeThisBook,
      rights: t.copyrightLicensing,
    };
    return labels[a.kind];
  };
  const actionIcon = (a: PublicationAction) =>
    a.kind === "download" ? <DownloadSimple size={16} aria-hidden="true" /> : a.external ? <ArrowSquareOut size={16} aria-hidden="true" /> : <EnvelopeSimple size={16} aria-hidden="true" />;
  const linkProps = (a: PublicationAction) =>
    a.kind === "download" ? { download: true } : a.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const citeAction = actions?.secondary.find((a) => a.kind === "cite");
  const minorActions = actions?.secondary.filter((a) => a.kind !== "cite" && a.kind !== "rights") ?? [];
  const lang = bookLangTag(book);
  const abstract = pickLocale(book.abstract, book.abstractZh, book.abstractZhHans, locale);
  const toc = model?.volume?.tableOfContents ?? [];
  const bookLanguage = model?.edition.language ?? lang;
  const related = getRelatedBooks(book);
  const isRestricted = book.license === "Restricted — Not for Sale";
  const isOpenAccess = book.license === "CC BY-NC-ND 4.0";
  const volumeLabel = (v: { volumeLabel?: Partial<Record<Locale, string>>; volumeNumber?: number }) =>
    v.volumeLabel?.[locale] ?? v.volumeLabel?.en ?? `${v.volumeNumber ?? ""}`;
  const editionLabel = model?.edition.editionLabel?.[locale];
  const joiner = locale === "en" ? " · " : "、";

  const sectionLabel: Record<SectionId, string> = {
    description: t.overview,
    volumes: t.volumesHeading,
    contents: t.tableOfContents,
    contributors: book.isEdited ? t.aboutEditors : t.aboutAuthor,
    details: t.publicationDetails,
    rights: t.rightsPermissions,
    cite: t.citeThisBook,
    related: t.related,
  };
  // A short abstract is already shown in full in the overview; repeating it
  // as a section adds nothing.
  const longAbstract = abstract.length > 280;
  const show: Record<SectionId, boolean> = {
    description: longAbstract || !!model?.work.researchValue?.length || !!model?.work.readership,
    volumes: isSet && setVolumes.length > 0,
    contents: toc.length > 0,
    contributors: book.authorBio.length > 0,
    details: true,
    rights: true,
    cite: true,
    related: related.length > 0,
  };
  const visibleSections = sections.filter((id) => show[id]);

  const seriesId = getBookSeriesId(book);
  const bookSeries = seriesId ? getSeries(seriesId) : undefined;
  // Month and year when the publisher has announced the month (2027-01).
  const pubDate = model?.edition.publicationDate ?? model?.edition.expectedPublicationDate;
  const pubM = pubDate?.match(/^(\d{4})-(\d{2})$/);
  const pubMonth = pubM
    ? en
      ? `${["January","February","March","April","May","June","July","August","September","October","November","December"][Number(pubM[2]) - 1]} ${pubM[1]}`
      : `${pubM[1]}年${Number(pubM[2])}月`
    : undefined;
  const keyFacts: [string, React.ReactNode][] = [
    ...(book.publicationYear ? [[isForthcoming ? t.expected : t.published, pubMonth ?? `${book.publicationYear}`] as [string, React.ReactNode]] : []),
    ...(book.isbn ? [[metadataFieldLabel("ISBN", locale), <span key="isbn" className="tabular-nums">{book.isbn}</span>] as [string, React.ReactNode]] : []),
    ...(book.eisbn ? [[metadataFieldLabel("eISBN", locale), <span key="eisbn" className="tabular-nums">{book.eisbn}</span>] as [string, React.ReactNode]] : []),
    ...(book.doi
      ? [[metadataFieldLabel("DOI", locale), <a key="doi" href={`https://doi.org/${book.doi}`} className="link break-all">{book.doi}</a>] as [string, React.ReactNode]]
      : []),
    ...(book.pages ? [[metadataFieldLabel("Pages", locale), `${book.pages}`] as [string, React.ReactNode]] : []),
    ...(isSet ? [[t.volumesHeading, volumeCountLabel(setVolumes.length, locale)] as [string, React.ReactNode]] : []),
    [metadataFieldLabel("Language", locale), languageLabel(book.language, locale)],
  ];

  const fullDetails: [string, React.ReactNode][] = [
    [metadataFieldLabel("Publisher", locale), book.publisher],
    [metadataFieldLabel("Place of Publication", locale), book.placeOfPublication === "Hong Kong" && locale !== "en" ? "香港" : book.placeOfPublication],
    ...(book.publicationYear ? [[metadataFieldLabel("Year", locale), pubMonth ?? `${book.publicationYear}`] as [string, React.ReactNode]] : []),
    ...(editionLabel ? [[t.edition, editionLabel] as [string, React.ReactNode]] : []),
    ...keyFacts.slice(book.publicationYear ? 1 : 0),
    [metadataFieldLabel("Format", locale), book.format.map((f) => formatLabel(f, locale)).join(locale === "en" ? ", " : "、")],
    [metadataFieldLabel("Type", locale), bookTypeLabel(book.bookType, locale)],
    [metadataFieldLabel("Status", locale), statusLabel(book.status, locale)],
    [metadataFieldLabel("Subject Area", locale), book.subjectArea.map((x) => subjectLabel(x, locale)).join(joiner)],
    ...(() => {
      const kw = model?.work.keywords?.[locale] ?? model?.work.keywords?.["zh-Hant"] ?? model?.work.keywords?.en;
      return kw?.length ? [[en ? "Keywords" : locale === "zh-Hans" ? "关键词" : "關鍵詞", kw.join(en ? ", " : "、")] as [string, React.ReactNode]] : [];
    })(),
    ...(model?.volume?.specs ?? []).map((sp) => [sp.label[locale] ?? sp.label["zh-Hant"] ?? sp.label.en ?? "", sp.value[locale] ?? sp.value["zh-Hant"] ?? sp.value.en ?? ""] as [string, React.ReactNode]),
    ...(bookSeries
      ? [[locale === "en" ? "Series" : locale === "zh-Hant" ? "書系" : "书系", <Link key="series" href={localeHref(`/book-series/${bookSeries.id}`, locale)} className="link">{bookSeries.title[locale]}</Link>] as [string, React.ReactNode]]
      : []),
  ];

  const contributorNames = (book.isEdited ? book.editors : book.authors).map((name) => ({
    name,
    latin: locale === "en" ? nameRomanizations[name] : undefined,
  }));

  // Formats of this page's products, with their real availability.
  const productRows = (model?.products ?? []).map((p) => ({
    id: p.id,
    format: formatName(p.format, locale),
    availability: availabilityName(p.availability, locale),
    price: p.price ? new Intl.NumberFormat(locale === "en" ? "en" : locale, { style: "currency", currency: p.price.currency }).format(p.price.amount) : undefined,
  }));

  const statusNote = isForthcoming ? t.forthcomingNote : isRestricted ? t.restrictedAccess : isOpenAccess ? t.openAccessNote : t.rightsNote;

  return (
    <>
      {/* Breadcrumb */}
      <Breadcrumb
        label={t.breadcrumb}
        trail={[
          { label: t.books, href: localeHref("/books", locale) },
          ...(setBook ? [{ label: setBook.title, href: localeHref(`/books/${setBook.slug}`, locale), lang }] : []),
        ]}
        current={setBook && model?.volume ? volumeLabel(model.volume) : book.title}
        currentLang={lang}
      />

      {/* ── Overview: cover · bibliographic overview · editions & access ── */}
      <Container>
        <div className="book-overview pt-8 pb-16 lg:pt-12 lg:pb-24 border-b border-line">
          <div className="bo-head min-w-0">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
              <p className="kicker">
                {[
                  bookTypeLabel(book.bookType, locale),
                  isForthcoming ? t.forthcoming : null,
                  isOpenAccess ? licenseLabel("Open Access", locale) : null,
                  isRestricted ? licenseLabel("Not for Sale", locale) : null,
                ].filter(Boolean).join(" · ")}
              </p>
            </div>

            <h1 className="type-h1 mt-4 break-words" lang={lang}>{book.title}</h1>
            {book.subtitle && (
              <p className="font-serif text-[clamp(0.9375rem,0.9rem+0.2vw,1.125rem)] leading-snug text-ink-2 mt-3" lang={lang}>
                {book.subtitle}
              </p>
            )}
            {locale === "en" && book.titleTranslation && (
              <p className="text-body text-ink-3 mt-3">[{book.titleTranslation}]</p>
            )}

            <p className="font-sans text-ui text-ink-2 mt-6">
              <span className="text-ink-3">{book.isEdited ? commonLabel("Edited by", locale) : commonLabel("By", locale)}</span>{" "}
              {contributorNames.map(({ name, latin }, i) => (
                <span key={name}>
                  {i > 0 && (locale === "en"
                    ? (i === contributorNames.length - 1 ? ` ${t.and} ` : ", ")
                    : (i === contributorNames.length - 1 ? t.and : "、"))}
                  {/* Plain <a>, not next/link: client-side transitions into a
                      unicode author slug 404 on static hosting. */}
                  <a href={`${localeHref(`/authors/${authorSlugForName(name)}`, locale)}/`} className="link font-medium">
                    <span lang={lang}>{name}</span>
                    {latin && <span className="font-normal"> ({latin})</span>}
                  </a>
                </span>
              ))}
              {/* One byline, as on Penguin and Chinese 整理本: 王亞南 著；整理、導讀 宋成文 */}
              {book.otherCredits?.map(({ name, role }) => (
                <span key={name}>
                  {en ? "; " : " 著；"}
                  <span className="text-ink-3">{role}</span>{" "}
                  <a href={`${localeHref(`/authors/${authorSlugForName(name)}`, locale)}/`} className="link font-medium">
                    <span lang={lang}>{name}</span>
                  </a>
                </span>
              ))}
            </p>
            <p className="meta mt-2">
              <span className="sr-only">{metadataFieldLabel("Subject Area", locale)}{locale === "en" ? ": " : "："}</span>
              {book.subjectArea.map((x) => subjectLabel(x, locale)).join(joiner)}
            </p>
          </div>

          <div className="bo-cover">
            {isSet && setVolumes.length > 1 ? (
              <CoverSwitcher
                volumes={setVolumes}
                labels={(nav?.volumes ?? []).map(volumeLabel)}
                groupLabel={t.coverSwitch}
                altPrefix={t.coverOf}
                locale={locale}
              />
            ) : (
              <CoverZoom books={[book]} altPrefix={t.coverOf} locale={locale} />
            )}
          </div>

          <aside className="bo-access min-w-0 self-start rounded-[var(--radius-lg)] bg-surface border border-line-soft p-5 lg:p-6" aria-labelledby="h-access">
            <h2 id="h-access" className="font-sans font-medium text-ui text-ink mb-4">{t.editionsAccess}</h2>

            {editionLabel && <p className="font-sans text-ui text-ink mb-4">{editionLabel}</p>}

            {nav && (
              <nav aria-label={t.volumeSwitch} className="mb-5">
                <ul className="flex flex-wrap gap-2">
                  {nav.setSlug && (
                    <li>
                      <Link
                        href={localeHref(`/books/${nav.setSlug}`, locale)}
                        aria-current={isSet ? "page" : undefined}
                        className={`inline-flex items-center min-h-[36px] px-3 font-sans text-meta border rounded-full ${isSet ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink hover:text-ink"}`}
                      >
                        {t.completeSet}
                      </Link>
                    </li>
                  )}
                  {nav.volumes.map((v) => {
                    const current = v.id === nav.currentId;
                    return (
                      <li key={v.id}>
                        <Link
                          href={localeHref(`/books/${v.slug}`, locale)}
                          aria-current={current ? "page" : undefined}
                          className={`inline-flex items-center min-h-[36px] px-3 font-sans text-meta border rounded-full ${current ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink hover:text-ink"}`}
                        >
                          {volumeLabel(v)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}

            {productRows.length > 0 ? (
              <ul className="border-t border-line-soft mb-4">
                {productRows.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2 border-b border-line-soft font-sans text-ui">
                    <span className="text-ink">{r.format}</span>
                    <span className="text-ink-3 text-meta">
                      {r.availability}
                      {r.price && <> · <span className="tabular-nums">{r.price}</span></>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-sans text-ui text-ink mb-2">{book.format.map((f) => formatLabel(f, locale)).join(joiner)}</p>
            )}
            <p className="meta">{statusNote}</p>

            {/* Every action comes from the Publication Action Resolver. */}
            <div className="flex flex-col gap-3 mt-6">
              {actions?.primary && (
                <a href={actions.primary.href} {...linkProps(actions.primary)} className="btn btn-ink w-full justify-center">
                  {actionIcon(actions.primary)} {actionLabel(actions.primary)}
                </a>
              )}
              {citeAction && (
                <a href={citeAction.href} className="btn btn-secondary w-full justify-center">
                  <Quotes size={16} aria-hidden="true" /> {t.citeThisBook}
                </a>
              )}
              <ShareButton locale={locale} title={book.title} />
              {minorActions.length > 0 && (
                <span className="flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-ui">
                  {minorActions.map((a) => (
                    <a key={`${a.kind}-${a.href}`} href={a.href} {...linkProps(a)} className="link">{actionLabel(a)}</a>
                  ))}
                </span>
              )}
            </div>

            <p className="meta mt-6">
              <a href="#rights" className="link">{t.rightsPermissions}</a>
              {" · "}
              {isOpenAccess ? licenseLabel("CC BY-NC-ND 4.0", locale) : isRestricted ? licenseLabel("Not for Sale", locale) : licenseLabel("All Rights Reserved", locale)}
            </p>
          </aside>

          <div className="bo-facts min-w-0">
            {abstract && (
              <p className="lede max-w-[60ch]" lang={locale === "en" ? "en" : undefined}>
                {firstSentences(abstract)}
              </p>
            )}
            {longAbstract && (
              <a href="#description" className="link-arrow mt-3">
                {t.readMore} <span aria-hidden="true">↓</span>
              </a>
            )}
            <Facts items={keyFacts} className={abstract ? "mt-10 pt-6 border-t border-line" : "pt-6 border-t border-line"} />
          </div>
        </div>
      </Container>

      {/* ── Sections ─────────────────────────────────────────────────── */}
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 pt-10 lg:pt-16">
          <aside className="lg:col-span-3">
            <nav aria-label={t.onThisPage} className="lg:sticky lg:top-28 mb-10 lg:mb-0 lg:p-5 lg:rounded-[var(--radius-lg)] lg:bg-surface lg:border lg:border-line-soft">
              <p className="eyebrow mb-3 lg:mb-4">{t.onThisPage}</p>
              <ul className="flex lg:flex-col gap-x-2 lg:gap-y-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-2 lg:pb-0 lg:mx-0 lg:px-0">
                {visibleSections.map((id) => (
                  <li key={id} className="shrink-0">
                    <a
                      href={`#${id}`}
                      className="block whitespace-nowrap lg:whitespace-normal px-3 py-2 lg:p-0 font-sans text-ui lg:text-body text-ink-2 hover:text-seal transition-colors rounded-full lg:rounded-none bg-stone-soft lg:bg-transparent"
                    >
                      {sectionLabel[id]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="lg:col-span-8 lg:col-start-5 space-y-16 lg:space-y-20 min-w-0">
            {show.description && (
              <section id="description" aria-labelledby="h-description" className="scroll-mt-28">
                <SectionHeading id="description">{t.overview}</SectionHeading>
                <div className="prose-reading">
                  {abstract.split("\n\n").map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                {model?.work.researchValue && model.work.researchValue.length > 0 && (
                  <div className="mt-8">
                    <h3 className="type-h3 mb-3">{en ? "Research value" : locale === "zh-Hans" ? "研究价值" : "研究價值"}</h3>
                    <ul className="grid gap-2 prose-reading list-disc pl-5">
                      {model.work.researchValue.map((rv, i) => (
                        <li key={i} lang={lang}>
                          <span className="font-medium text-ink">{rv.term[locale] ?? rv.term["zh-Hant"] ?? rv.term.en}</span>{"　"}
                          {rv.text[locale] ?? rv.text["zh-Hant"] ?? rv.text.en}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {model?.work.readership && (
                  <div className="mt-8">
                    <h3 className="type-h3 mb-3">{en ? "Readership" : locale === "zh-Hans" ? "读者对象" : "讀者對象"}</h3>
                    <p className="prose-reading" lang={lang}>{model.work.readership[locale] ?? model.work.readership["zh-Hant"] ?? model.work.readership.en}</p>
                  </div>
                )}
              </section>
            )}

            {show.volumes && (
              <section id="volumes" aria-labelledby="h-volumes" className="scroll-mt-28">
                <SectionHeading id="volumes">{t.volumesHeading}</SectionHeading>
                <div className="space-y-12">
                  {setVolumes.map((v, k) => {
                    const vm = getBookPageModel(v.slug);
                    const vAbstract = pickLocale(v.abstract, v.abstractZh, v.abstractZhHans, locale);
                    const vToc = vm?.volume?.tableOfContents ?? [];
                    const vFacts: [string, React.ReactNode][] = [
                      ...(v.isbn ? [[metadataFieldLabel("ISBN", locale), <span key="i" className="tabular-nums">{v.isbn}</span>] as [string, React.ReactNode]] : []),
                      ...(v.eisbn ? [[metadataFieldLabel("eISBN", locale), <span key="e" className="tabular-nums">{v.eisbn}</span>] as [string, React.ReactNode]] : []),
                      ...(v.pages ? [[metadataFieldLabel("Pages", locale), `${v.pages}`] as [string, React.ReactNode]] : []),
                    ];
                    const href = localeHref(`/books/${v.slug}`, locale);
                    return (
                      <article key={v.slug} className="grid grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)] gap-x-5 sm:gap-x-8 gap-y-4" aria-labelledby={`vol-${k}`}>
                        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
                          <BookCover book={v} />
                        </Link>
                        <div className="min-w-0">
                          <p className="eyebrow">{nav ? volumeLabel(nav.volumes[k]) : ""}</p>
                          <h3 id={`vol-${k}`} className="font-serif text-lead leading-snug text-ink mt-2" lang={lang}>
                            <Link href={href} className="hover:underline underline-offset-4 decoration-1 decoration-line-strong">{v.title}</Link>
                          </h3>
                          {locale === "en" && v.titleTranslation && <p className="meta mt-1">{v.titleTranslation}</p>}
                          <Facts items={vFacts} className="mt-4" />
                          {vAbstract && <p className="prose-reading mt-4">{vAbstract}</p>}
                          <Link href={href} className="link-arrow mt-4">{t.viewVolume}</Link>
                        </div>
                        {vToc.length > 0 && (
                          <div className="col-span-2">
                            <h4 className="eyebrow !text-ink-2 mb-3">{t.tableOfContents}</h4>
                            <TableOfContents nodes={vToc} locale={locale} bookLanguage={bookLanguage} />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {show.contents && (
              <section id="contents" aria-labelledby="h-contents" className="scroll-mt-28">
                <SectionHeading id="contents">{t.tableOfContents}</SectionHeading>
                <TableOfContents nodes={toc} locale={locale} bookLanguage={bookLanguage} />
              </section>
            )}

            {show.contributors && (
              <section id="contributors" aria-labelledby="h-contributors" className="scroll-mt-28">
                <SectionHeading id="contributors">{sectionLabel.contributors}</SectionHeading>
                <div className="space-y-8">
                  {book.authorBio.map((bio) => (
                    <div key={bio.name} className="grid grid-cols-[3.5rem_1fr] gap-5">
                      <Monogram name={bio.name} />
                      <div>
                        <p className="type-h3" lang={lang}>
                          {bio.name}
                          {bio.role && <span className="font-normal text-ink-3"> · {bio.role}</span>}
                          {locale === "en" && nameRomanizations[bio.name] && (
                            <span className="font-normal text-ink-3"> ({nameRomanizations[bio.name]})</span>
                          )}
                        </p>
                        <p className="prose-reading mt-2">{pickLocale(bio.bio, bio.bioZh, bio.bioZhHans, locale)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section id="details" aria-labelledby="h-details" className="scroll-mt-28">
              <SectionHeading id="details">{t.publicationDetails}</SectionHeading>
              <dl className="border-t border-line">
                {fullDetails.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-1 sm:grid-cols-[13rem_1fr] gap-x-6 gap-y-0.5 py-3 border-b border-line-soft">
                    <dt className="meta">{label}</dt>
                    <dd className="font-sans text-ui text-ink break-words">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="rights" aria-labelledby="h-rights" className="scroll-mt-28">
              <SectionHeading id="rights">{t.rightsPermissions}</SectionHeading>
              <div className="prose-reading">
                {isOpenAccess ? (
                  <>
                    <p className="font-medium text-ink">{t.ccTitle}</p>
                    <p className="meta">{t.ccSub}</p>
                    <p>{t.ccBody}</p>
                    <p>
                      <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener noreferrer" className="link">
                        {t.viewLicence}
                      </a>
                    </p>
                  </>
                ) : (
                  model?.work.rightsStatement ? (
                  <>
                    {(model.work.rightsStatement[locale] ?? model.work.rightsStatement["zh-Hant"] ?? model.work.rightsStatement.en ?? "").split("\n\n").map((para) => (
                      <p key={para} lang={lang}>{para}</p>
                    ))}
                    <p>
                      <Link href={localeHref("/policies/copyright", locale)} className="link">{t.copyrightPolicy}</Link>
                    </p>
                  </>
                  ) : (
                  <>
                    <p className="font-medium text-ink">
                      ©{isForthcoming || !book.publicationYear ? "" : ` ${book.publicationYear}`} <span lang={lang}>{credit}</span>{en ? ". " : "。"}{t.allRightsReserved}
                    </p>
                    <p>{isRestricted ? t.restrictedBody : t.defaultBody}</p>
                    <p>
                      <Link href={localeHref("/policies/copyright", locale)} className="link">{t.copyrightPolicy}</Link>
                    </p>
                  </>
                  )
                )}
              </div>
            </section>

            <section id="cite" aria-labelledby="h-cite" className="scroll-mt-28">
              <SectionHeading id="cite">{t.citeThisBook}</SectionHeading>
              <CiteBlock
                locale={locale}
                formats={[
                  { id: "psg", label: t.psgFormat, text: citationPSG },
                  { id: "apa", label: "APA 7", text: apaCitation(book) },
                  { id: "bibtex", label: "BibTeX", text: bibtexCitation(book), mono: true },
                  { id: "ris", label: "RIS · EndNote", text: risCitation(book), mono: true },
                ]}
              />
            </section>

            {show.related && (
              <section id="related" aria-labelledby="h-related" className="scroll-mt-28">
                <h2 id="h-related" className="type-h2 mb-8">{t.related}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
                  {related.map((b) => (
                    <BookCard key={b.slug} book={b} locale={locale} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
