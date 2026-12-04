export type BookType =
  | "Monograph"
  | "Edited Volume"
  | "Textbook"
  | "Research Report"
  | "Conference Proceedings"
  | "Open Access";

export type BookStatus = "Published" | "Forthcoming";

export interface AuthorBio {
  name: string;
  bio: string;
  bioZh?: string;
  bioZhHans?: string;
}

/** Whether a record is a real publication or a development/test fixture. */
export type RecordType = "production" | "fixture";

/** Whether a record may appear on the public site. */
export type Visibility = "public" | "draft" | "hidden";

export interface Book {
  recordType: RecordType;
  visibility: Visibility;
  slug: string;
  title: string;
  subtitle?: string;
  authors: string[];
  editors: string[];
  isEdited: boolean;
  publisher: string;
  placeOfPublication: string;
  publicationYear: number;
  /** Empty until an ISBN is assigned (forthcoming titles); hidden when empty. */
  isbn: string;
  eisbn?: string;
  doi?: string;
  language: string;
  /** Omitted until the page extent is final. */
  pages?: number;
  format: string[];
  subjectArea: string[];
  bookType: BookType;
  status: BookStatus;
  abstract: string;
  abstractZh?: string;
  abstractZhHans?: string;
  tableOfContents: string[];
  tableOfContentsZh?: string[];
  tableOfContentsZhHans?: string[];
  authorBio: AuthorBio[];
  hasSampleChapter: boolean;
  coverTone: "white" | "light" | "medium";
  coverImage?: string;
  /** English rendering of a non-English title, shown on English pages. */
  titleTranslation?: string;
  /** Public file URLs. Only set when the file actually exists and the
      licence allows open download — the page shows download actions only then. */
  pdfUrl?: string;
  epubUrl?: string;
  /** Intrinsic pixel size of coverImage — reserves layout space, never crops. */
  coverSize?: [number, number];
  /** May this record be offered as a citable scholarly publication
      (Highwire citation_* tags, JSON-LD)? Independent of recordType and
      visibility: a real record can be public but not (yet) citable. */
  citationEligible?: boolean;
  license: "All Rights Reserved" | "CC BY-NC-ND 4.0" | "Restricted — Not for Sale";
}

/**
 * The official catalogue: published and formally announced titles only.
 * Development fixtures are kept with the tests and are never imported here.
 */
export const books: Book[] = [
  {
    recordType: "production",
    visibility: "public",
    slug: "chan-buddhism-sinicization-collected-essays-cn",
    title: "禅宗与佛教中国化论集",
    titleTranslation: "Essays on Chan Buddhism and the Sinicization of Buddhism",
    subtitle: "少林七十字辈、寺院传承与佛典翻译研究（2016—2026）",
    authors: ["释延晗"],
    editors: [],
    isEdited: false,
    publisher: "Panorama Scholarly Group Limited",
    placeOfPublication: "Hong Kong",
    publicationYear: 2026,
    isbn: "978-988-72442-0-2",
    eisbn: "978-988-72442-1-9",
    language: "Chinese (Simplified)",
    pages: 172,
    format: ["Paperback", "PDF eBook"],
    subjectArea: ["Chan Buddhism", "Buddhist Studies", "Sinicization of Buddhism"],
    bookType: "Monograph",
    status: "Published",
    abstract:
      "Essays on Chan Buddhism and the Sinicization of Buddhism is a collection of research articles by the monastic scholar Shi Yanhan on Chan Buddhism and the sinicization of Buddhism, bringing together more than sixteen essays written between 2016 and 2026. The essays address a range of topics within this field, including the Shaolin seventy-character generational lineage and the sinicization of Buddhism, Chongyuan Monastery in Suzhou and the sinicization of Buddhism, and the translation of Buddhist scriptures and its role in sinicization. The collection offers a valuable contribution to contemporary scholarship on Chan Buddhism and the sinicization of Buddhism.",
    abstractZh:
      "《禪宗與佛教中國化論集》是釋延晗法師關於禪宗與佛教中國化研究文章的結集，收錄了2016年至2026年間與禪宗及佛教中國化相關的文章共計十六餘篇。書中論述涉及禪宗與佛教中國化的諸多方面，包括少林七十字輩與佛教的中國化、蘇州重元寺與佛教中國化、佛教經典翻譯與佛教中國化等內容的探討，對當代禪宗與佛教中國化研究而言有一定的價值。",
    abstractZhHans:
      "《禅宗与佛教中国化论集》是释延晗法师关于禅宗与佛教中国化研究文章的结集，收录了2016年至2026年间与禅宗及佛教中国化相关的文章共计十六余篇。书中论述涉及禅宗与佛教中国化的诸多方面，包括少林七十字辈与佛教的中国化、苏州重元寺与佛教中国化、佛教经典翻译与佛教中国化等内容的探讨，对当代禅宗与佛教中国化研究而言有一定的价值。",
    tableOfContents: [
      "Foreword (Huang Xingwang / Ruwen)",
      "Examining the Life and Deeds of Fuyu through the 'Stele of Master Yu'",
      "The Origins of the 'Buddhist-Daoist Controversy' from the Perspective of Yuan-Dynasty Church-State Relations",
      "Xueting Fuyu and the Buddhist-Daoist Controversy",
      "Xueting Fuyu's Sense of Family and Nation",
      "Buddhist Policy and the State of Chan Buddhism in the Era of Xueting Fuyu",
      "A Brief Analysis of Xueting Fuyu's Path from 'Bodhicitta' to 'Loyalty and Righteousness'",
      "Xueting Fuyu's View of Gratitude",
      "The Shaolin 'Seventy-Character Generational Lineage' and the Sinicization of Buddhism",
      "The Influence of Faxian's Journey to the West on Buddhism and Its Modern Significance",
      "'Perfect Interfusion' in the Fayan School and Its Modern Value",
      "A Study of the Imperially Revised Baizhang Pure Rules from the Perspective of Yuan-Dynasty Buddhist Policy",
      "Continuity and Innovation in the Chan Thought of Gaofeng Yuanmiao of the Yuan Dynasty",
      "Continuity and Innovation in Zhongfeng Mingben's Thought through the Lens of Chan-Pure Land Syncretism",
      "The Translation of Buddhist Texts and the Sinicization of Buddhism",
      "Chongyuan Monastery in Suzhou and the Sinicization of Buddhism",
      "Continuity and Innovation in Shitou Xiqian's Chan Thought in the Jingde Chuandeng Lu",
      "Shengtang Monastery in Suzhou and the Sinicization of Buddhism",
      "'Perfect Interfusion' in Chan Buddhism and Its Modern Value",
      "Afterword",
    ],
    tableOfContentsZhHans: [
      "序（黄兴旺 / 如闻）",
      "从\"裕公碑\"考察福裕行迹",
      "元代政教关系视域下\"佛道之争\"的起因",
      "雪庭福裕与佛道之争",
      "雪庭福裕的家国情怀",
      "雪庭福裕时代的佛教政策与禅宗状况",
      "浅析雪庭福裕\"菩提心\"到\"忠义心\"",
      "雪庭福裕的感恩观",
      "\"少林七十字辈\"与佛教的中国化",
      "法显西行对佛教的影响及其现代意义",
      "法眼宗\"圆融\"及其现代价值",
      "元代佛教政策视角中《敕修百丈清规》研究",
      "元代高峰原妙禅学思想的守正创新",
      "从\"禅净\"融合看中峰明本的守正创新",
      "佛教典籍翻译与佛教中国化",
      "苏州重元寺与佛教的中国化",
      "《景德传灯录》中石头希迁禅学的守正创新",
      "苏州圣堂寺与佛教的中国化",
      "禅宗\"圆融\"及其现代价值",
      "后记",
    ],
    tableOfContentsZh: [
      "序（黃興旺 / 如聞）",
      "從「裕公碑」考察福裕行跡",
      "元代政教關係視域下「佛道之爭」的起因",
      "雪庭福裕與佛道之爭",
      "雪庭福裕的家國情懷",
      "雪庭福裕時代的佛教政策與禪宗狀況",
      "淺析雪庭福裕「菩提心」到「忠義心」",
      "雪庭福裕的感恩觀",
      "「少林七十字輩」與佛教的中國化",
      "法顯西行對佛教的影響及其現代意義",
      "法眼宗「圓融」及其現代價值",
      "元代佛教政策視角中《敕修百丈清規》研究",
      "元代高峰原妙禪學思想的守正創新",
      "從「禪淨」融合看中峰明本的守正創新",
      "佛教典籍翻譯與佛教中國化",
      "蘇州重元寺與佛教的中國化",
      "《景德傳燈錄》中石頭希遷禪學的守正創新",
      "蘇州聖堂寺與佛教的中國化",
      "禪宗「圓融」及其現代價值",
      "後記",
    ],
    authorBio: [
      {
        name: "释延晗",
        bio: "Shi Yanhan is a native of Luoyang, Henan Province, and a postgraduate of Henan University of Science and Technology and the Jiechuang Buddhist Studies Institute. He took monastic vows at Shaolin Monastery on Mount Song, received novice precepts at Pingxing Monastery on Mount Taimu, and received full ordination at the Tianzhong Hall of Nanhai Chan Monastery. He currently lectures at Hanshan College, Jiangsu Buddhist Academy. His research focuses on East Asian Chan Buddhist literature and thought.",
        bioZh:
          "釋延晗，河南洛陽人，河南科技大學與戒幢佛學研究所研究生；祝髮於嵩山少林寺；學戒於太姥山平興寺；具戒於南海禪寺天中堂；現為江蘇佛學院寒山學院講師；主要研究方向為東亞禪宗文獻與思想。",
        bioZhHans:
          "释延晗，河南洛阳人，河南科技大学与戒幢佛学研究所研究生；祝发于嵩山少林寺；学戒于太姥山平兴寺；具戒于南海禅寺天中堂；现为江苏佛学院寒山学院讲师；主要研究方向为东亚禅宗文献与思想。",
      },
    ],
    hasSampleChapter: true,
    coverTone: "light",
    coverImage: "/covers/CBSB-1200.jpg",
    coverSize: [1200, 1687],
    citationEligible: true,
    license: "Restricted — Not for Sale",
  },
  {
    recordType: "production",
    visibility: "public",
    slug: "china-development-strategy-policy-practice-vol1-cn",
    title: "中国发展战略与政策实践（上册）",
    titleTranslation: "China's Development Strategy and Policy Practice, Volume 1",
    subtitle: "“十五五”时期的体制机制改革与现代化路径探索",
    authors: [],
    editors: ["宋成文", "吴梦舟", "王昕萌", "徐荣利", "陈霏霏"],
    isEdited: true,
    publisher: "Panorama Scholarly Group Limited",
    placeOfPublication: "Hong Kong",
    publicationYear: 2027,
    isbn: "",
    language: "Chinese (Simplified)",
    format: ["Paperback"],
    subjectArea: ["Development Studies", "Public Policy", "Institutional Reform"],
    bookType: "Edited Volume",
    status: "Forthcoming",
    abstract:
      "China's Development Strategy and Policy Practice, edited by Chengwen Song, Mengzhou Wu, Xinmeng Wang, Rongli Xu and Feifei Chen, examines institutional and systemic reform and paths to modernization during the 15th Five-Year Plan period. The work is published in two volumes; this is Volume 1.",
    abstractZh:
      "《中國發展戰略與政策實踐》由宋成文、吳夢舟、王昕萌、徐榮利、陳霏霏編著，探討「十五五」時期的體制機制改革與現代化路徑。全書分上、下兩冊，本冊為上冊。",
    abstractZhHans:
      "《中国发展战略与政策实践》由宋成文、吴梦舟、王昕萌、徐荣利、陈霏霏编著，探讨“十五五”时期的体制机制改革与现代化路径。全书分上、下两册，本册为上册。",
    tableOfContents: [],
    authorBio: [],
    hasSampleChapter: false,
    coverTone: "white",
    coverImage: "https://image.panorama-sg.com/image/china-dev-strategy-policy-vol1.jpg",
    coverSize: [2400, 3388],
    citationEligible: true,
    license: "All Rights Reserved",
  },
  {
    recordType: "production",
    visibility: "public",
    slug: "china-development-strategy-policy-practice-vol2-cn",
    title: "中国发展战略与政策实践（下册）",
    titleTranslation: "China's Development Strategy and Policy Practice, Volume 2",
    subtitle: "“十五五”时期的体制机制改革与现代化路径探索",
    authors: [],
    editors: ["宋成文", "吴梦舟", "王昕萌", "徐荣利", "陈霏霏"],
    isEdited: true,
    publisher: "Panorama Scholarly Group Limited",
    placeOfPublication: "Hong Kong",
    publicationYear: 2027,
    isbn: "",
    language: "Chinese (Simplified)",
    format: ["Paperback"],
    subjectArea: ["Development Studies", "Public Policy", "Institutional Reform"],
    bookType: "Edited Volume",
    status: "Forthcoming",
    abstract:
      "China's Development Strategy and Policy Practice, edited by Chengwen Song, Mengzhou Wu, Xinmeng Wang, Rongli Xu and Feifei Chen, examines institutional and systemic reform and paths to modernization during the 15th Five-Year Plan period. The work is published in two volumes; this is Volume 2.",
    abstractZh:
      "《中國發展戰略與政策實踐》由宋成文、吳夢舟、王昕萌、徐榮利、陳霏霏編著，探討「十五五」時期的體制機制改革與現代化路徑。全書分上、下兩冊，本冊為下冊。",
    abstractZhHans:
      "《中国发展战略与政策实践》由宋成文、吴梦舟、王昕萌、徐荣利、陈霏霏编著，探讨“十五五”时期的体制机制改革与现代化路径。全书分上、下两册，本册为下册。",
    tableOfContents: [],
    authorBio: [],
    hasSampleChapter: false,
    coverTone: "white",
    coverImage: "https://image.panorama-sg.com/image/china-dev-strategy-policy-vol2.jpg",
    coverSize: [2400, 3388],
    citationEligible: true,
    license: "All Rights Reserved",
  },
  {
    recordType: "production",
    visibility: "public",
    slug: "weight-of-institutions",
    title: "The Weight of Institutions",
    subtitle: "Formalism, Organizational Communication, and Work Attitudes in Chinese Universities",
    authors: ["Chengwen Song"],
    editors: [],
    isEdited: false,
    publisher: "Panorama Scholarly Group Limited",
    placeOfPublication: "Hong Kong",
    publicationYear: 2027,
    isbn: "",
    language: "English",
    format: ["Paperback"],
    subjectArea: ["Higher Education", "Organizational Communication", "Public Administration"],
    bookType: "Monograph",
    status: "Forthcoming",
    abstract:
      "The Weight of Institutions by Chengwen Song is a study of formalism, organizational communication and work attitudes in Chinese universities.",
    abstractZh:
      "宋成文所著《The Weight of Institutions》研究中國高校中的形式主義、組織傳播與工作態度。",
    abstractZhHans:
      "宋成文所著《The Weight of Institutions》研究中国高校中的形式主义、组织传播与工作态度。",
    tableOfContents: [],
    authorBio: [],
    hasSampleChapter: false,
    coverTone: "light",
    coverImage: "https://image.panorama-sg.com/image/weight-of-institutions.jpg",
    coverSize: [2400, 3291],
    citationEligible: true,
    license: "All Rights Reserved",
  },
];

// ─── Public catalogue ───────────────────────────────────────────────────────
// Single source for every public surface: catalogue pages, search, authors,
// series, related titles and the sitemap. Only real records the publisher
// has made public are included. There is no switch to show fixtures.
export function isPublicRecord(book: Book): boolean {
  return book.recordType === "production" && book.visibility === "public";
}

// Published first, then newest, then by title.
export const catalogue: Book[] = books.filter(isPublicRecord).sort((a, b) => {
  if (a.status !== b.status) return a.status === "Published" ? -1 : 1;
  return b.publicationYear - a.publicationYear || a.title.localeCompare(b.title);
});

export function getBookBySlug(slug: string): Book | undefined {
  return catalogue.find((b) => b.slug === slug);
}

export function getRelatedBooks(book: Book, limit = 3): Book[] {
  const subjects = new Set(book.subjectArea);
  return catalogue
    .filter((b) => b.slug !== book.slug)
    .map((b) => ({ b, score: b.subjectArea.filter((s) => subjects.has(s)).length + (b.bookType === book.bookType ? 0.5 : 0) }))
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map(({ b }) => b);
}

export function bookCredit(book: Book): string {
  return (book.isEdited ? book.editors : book.authors).join(", ");
}

// Latin-script forms of CJK contributor names, taken from the published
// author biographies. Shown alongside the original on English pages.
export const nameRomanizations: Record<string, string> = {
  释延晗: "Shi Yanhan",
  宋成文: "Chengwen Song",
  吴梦舟: "Mengzhou Wu",
  王昕萌: "Xinmeng Wang",
  徐荣利: "Rongli Xu",
  陈霏霏: "Feifei Chen",
};

// BCP 47 tag for the language a book is written in, so titles and abstracts
// get correct glyphs, hyphenation and screen-reader pronunciation.
export function bookLangTag(book: Book): string {
  if (book.language === "Chinese (Simplified)") return "zh-Hans";
  if (book.language === "Chinese (Traditional)") return "zh-Hant";
  if (book.language === "German") return "de";
  return "en";
}

export function getBooksByType(type: BookType | "All" | "Forthcoming"): Book[] {
  if (type === "All") return catalogue;
  if (type === "Forthcoming") return catalogue.filter((b) => b.status === "Forthcoming");
  return catalogue.filter((b) => b.bookType === type);
}

export interface AuthorSummary {
  name: string;
  slug: string;
  bio?: string;
  bioZh?: string;
  bioZhHans?: string;
  books: Book[];
}

// Slugs are kept ASCII-only, even for CJK names — this Next.js version has
// a static-export bug where a raw non-ASCII generateStaticParams() value
// doesn't reliably match back up with the params the page component
// receives at render time, silently producing a notFound() page instead of
// the real one. Encoding non-ASCII characters as \uXXXX code points sidesteps
// it entirely while staying stable and human-traceable.
export function slugifyName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, ""); // strip combining accents from Latin names

  return Array.from(cleaned)
    .map((ch) =>
      /[a-z0-9]/.test(ch) ? ch : /[\s._]/.test(ch) ? "-" : `-u${ch.codePointAt(0)!.toString(16)}-`
    )
    .join("")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Author pages are built from the public catalogue only, so a draft or
// hidden manuscript never exposes its contributors.
export function getAllAuthors(): AuthorSummary[] {
  const bySlug = new Map<string, AuthorSummary>();
  for (const book of catalogue) {
    const names = book.isEdited ? book.editors : book.authors;
    for (const name of names) {
      const slug = slugifyName(name);
      const authorBio = book.authorBio.find((b) => b.name === name);
      const bio = authorBio?.bio;
      const bioZh = authorBio?.bioZh;
      const bioZhHans = authorBio?.bioZhHans;
      const existing = bySlug.get(slug);
      if (existing) {
        existing.books.push(book);
        if (!existing.bio && bio) existing.bio = bio;
        if (!existing.bioZh && bioZh) existing.bioZh = bioZh;
        if (!existing.bioZhHans && bioZhHans) existing.bioZhHans = bioZhHans;
      } else {
        bySlug.set(slug, { name, slug, bio, bioZh, bioZhHans, books: [book] });
      }
    }
  }
  return Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function getAuthorBySlug(slug: string): AuthorSummary | undefined {
  return getAllAuthors().find((a) => a.slug === slug);
}
