import type { Locale } from "@/lib/locale";

type BiDict = Record<string, { zhHant: string; zhHans: string }>;

// Fixed-vocabulary strings that repeat across many files (book cards, filter
// tabs, book detail metadata table, home page package cards, etc.) — kept in
// one place so each string is only translated once.

const bookType: BiDict = {
  Monograph: { zhHant: "學術專著", zhHans: "学术专著" },
  "Essay Collection": { zhHant: "學術文集", zhHans: "学术文集" },
  "Edited Volume": { zhHant: "編著文集", zhHans: "编著文集" },
  Textbook: { zhHant: "學術教材", zhHans: "学术教材" },
  "Reference Work": { zhHant: "參考書", zhHans: "参考书" },
  "Research Report": { zhHant: "研究報告", zhHans: "研究报告" },
  "Conference Proceedings": { zhHant: "會議論文集", zhHans: "会议论文集" },
  "Open Access": { zhHant: "開放獲取", zhHans: "开放获取" },
  All: { zhHant: "全部", zhHans: "全部" },
  Forthcoming: { zhHant: "即將出版", zhHans: "即将出版" },
};

const status: BiDict = {
  Published: { zhHant: "已出版", zhHans: "已出版" },
  Forthcoming: { zhHant: "即將出版", zhHans: "即将出版" },
};

const license: BiDict = {
  "All Rights Reserved": { zhHant: "版權所有", zhHans: "版权所有" },
  "CC BY-NC-ND 4.0": { zhHant: "CC BY-NC-ND 4.0", zhHans: "CC BY-NC-ND 4.0" },
  "Restricted — Not for Sale": { zhHant: "限定流通 — 非賣品", zhHans: "限定流通 — 非卖品" },
  "Not for Sale": { zhHant: "非賣品", zhHans: "非卖品" },
};

const metadataField: BiDict = {
  Publisher: { zhHant: "出版者", zhHans: "出版者" },
  "Place of Publication": { zhHant: "出版地", zhHans: "出版地" },
  Year: { zhHant: "出版年份", zhHans: "出版年份" },
  ISBN: { zhHant: "ISBN", zhHans: "ISBN" },
  eISBN: { zhHant: "電子書 ISBN", zhHans: "电子书 ISBN" },
  DOI: { zhHant: "DOI", zhHans: "DOI" },
  Language: { zhHant: "語言", zhHans: "语言" },
  Pages: { zhHant: "頁數", zhHans: "页数" },
  Format: { zhHant: "出版形式", zhHans: "出版形式" },
  Type: { zhHant: "類型", zhHans: "类型" },
  Status: { zhHant: "狀態", zhHans: "状态" },
  "Subject Area": { zhHant: "學科領域", zhHans: "学科领域" },
  "Legal Publisher": { zhHant: "法定出版者", zhHans: "法定出版者" },
  "Publishing Imprint": { zhHant: "出版品牌", zhHans: "出版品牌" },
  "Registered Address": { zhHant: "註冊地址", zhHans: "注册地址" },
  Website: { zhHant: "網站", zhHans: "网站" },
  "Publishing Inquiries": { zhHant: "出版諮詢", zhHans: "出版咨询" },
};

const common: BiDict = {
  "Learn more": { zhHant: "了解更多", zhHans: "了解更多" },
  "Back to Books": { zhHant: "返回書目", zhHans: "返回书目" },
  "Submit Inquiry": { zhHant: "提交諮詢", zhHans: "提交咨询" },
  "Browse all books": { zhHant: "瀏覽全部書目", zhHans: "浏览全部书目" },
  "Browse Books": { zhHant: "瀏覽書目", zhHans: "浏览书目" },
  "Contact Us": { zhHant: "聯絡我們", zhHans: "联系我们" },
  View: { zhHant: "查看", zhHans: "查看" },
  By: { zhHant: "作者", zhHans: "作者" },
  "Edited by": { zhHant: "主編", zhHans: "主编" },
  "(Ed.)": { zhHant: "（主編）", zhHans: "（主编）" },
  "(Eds.)": { zhHant: "（主編）", zhHans: "（主编）" },
  "Request a Copy": { zhHant: "索取樣書", zhHans: "索取样书" },
  "Order Inquiry": { zhHant: "訂購諮詢", zhHans: "订购咨询" },
  "Institutional Purchase Inquiry": { zhHant: "機構採購諮詢", zhHans: "机构采购咨询" },
  "Request Sample Chapter": { zhHant: "索取樣章", zhHans: "索取样章" },
  "Book Description": { zhHant: "內容簡介", zhHans: "内容简介" },
  "Table of Contents": { zhHant: "目錄", zhHans: "目录" },
  "About the Author": { zhHant: "作者簡介", zhHans: "作者简介" },
  "About the Editors": { zhHant: "主編簡介", zhHans: "主编简介" },
  "How to Cite": { zhHant: "引用格式", zhHans: "引用格式" },
  "Copyright and Licensing": { zhHant: "版權與授權", zhHans: "版权与授权" },
};

// Subject areas of the real catalogue. Keys stay as stored on the book record
// (also used for citation_keywords); Chinese pages show these terms.
const subject: BiDict = {
  "Chan Buddhism": { zhHant: "禪宗", zhHans: "禅宗" },
  "Buddhist Studies": { zhHant: "佛教研究", zhHans: "佛教研究" },
  "Sinicization of Buddhism": { zhHant: "佛教中國化", zhHans: "佛教中国化" },
  "Development Studies": { zhHant: "發展研究", zhHans: "发展研究" },
  "Public Policy": { zhHant: "公共政策", zhHans: "公共政策" },
  "Institutional Reform": { zhHant: "制度改革", zhHans: "制度改革" },
  "Higher Education": { zhHant: "高等教育", zhHans: "高等教育" },
  "Organizational Communication": { zhHant: "組織傳播", zhHans: "组织传播" },
  "Public Administration": { zhHant: "公共行政", zhHans: "公共行政" },
  "Political Science": { zhHant: "政治學", zhHans: "政治学" },
  "Political Economy": { zhHant: "政治經濟學", zhHans: "政治经济学" },
  "Chinese Institutional History": { zhHant: "中國制度史", zhHans: "中国制度史" },
};

// English keys are written in Title Case so they read as stable identifiers;
// on screen every label is sentence case. Acronyms (ISBN, DOI, CC) keep caps.
function sentenceCase(key: string): string {
  return key.replace(/(?<=\s|–|—|-)([A-Z])([a-z]+)/g, (_m, a: string, b: string) => a.toLowerCase() + b);
}

function lookup(dict: BiDict, key: string, locale: Locale): string {
  if (locale === "zh-Hant") return dict[key]?.zhHant ?? key;
  if (locale === "zh-Hans") return dict[key]?.zhHans ?? key;
  return dict[key] ? sentenceCase(key) : key;
}

export const bookTypeLabel = (key: string, locale: Locale) => lookup(bookType, key, locale);
export const statusLabel = (key: string, locale: Locale) => lookup(status, key, locale);
export const licenseLabel = (key: string, locale: Locale) => lookup(license, key, locale);
export const metadataFieldLabel = (key: string, locale: Locale) => lookup(metadataField, key, locale);
export const commonLabel = (key: string, locale: Locale) => lookup(common, key, locale);
// Subject names are proper terms in English, so they keep their own casing.
export const subjectLabel = (key: string, locale: Locale) =>
  locale === "zh-Hant" ? subject[key]?.zhHant ?? key : locale === "zh-Hans" ? subject[key]?.zhHans ?? key : key;
