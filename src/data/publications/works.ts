import type { BookWork } from "@/domain/publishing/types";

/** Works in the official catalogue. Texts are the publisher's own copy. */
export const works: BookWork[] = [
  {
    id: "chan-buddhism-sinicization-essays",
    slug: "chan-buddhism-sinicization-collected-essays-cn",
    title: "禅宗与佛教中国化论集",
    subtitle: "少林七十字辈、寺院传承与佛典翻译研究（2016—2026）",
    titleTranslations: { en: "Essays on Chan Buddhism and the Sinicization of Buddhism" },
    abstract: { en: "Essays on Chan Buddhism and the Sinicization of Buddhism is a collection of research articles by the monastic scholar Shi Yanhan on Chan Buddhism and the sinicization of Buddhism, bringing together more than sixteen essays written between 2016 and 2026. The essays address a range of topics within this field, including the Shaolin seventy-character generational lineage and the sinicization of Buddhism, Chongyuan Monastery in Suzhou and the sinicization of Buddhism, and the translation of Buddhist scriptures and its role in sinicization. The collection offers a valuable contribution to contemporary scholarship on Chan Buddhism and the sinicization of Buddhism.", "zh-Hant": "《禪宗與佛教中國化論集》是釋延晗法師關於禪宗與佛教中國化研究文章的結集，收錄了2016年至2026年間與禪宗及佛教中國化相關的文章共計十六餘篇。書中論述涉及禪宗與佛教中國化的諸多方面，包括少林七十字輩與佛教的中國化、蘇州重元寺與佛教中國化、佛教經典翻譯與佛教中國化等內容的探討，對當代禪宗與佛教中國化研究而言有一定的價值。", "zh-Hans": "《禅宗与佛教中国化论集》是释延晗法师关于禅宗与佛教中国化研究文章的结集，收录了2016年至2026年间与禅宗及佛教中国化相关的文章共计十六余篇。书中论述涉及禅宗与佛教中国化的诸多方面，包括少林七十字辈与佛教的中国化、苏州重元寺与佛教中国化、佛教经典翻译与佛教中国化等内容的探讨，对当代禅宗与佛教中国化研究而言有一定的价值。" },
    // Confirmed by the publisher (2026-12-05): this overview is the book's
    // formal, complete abstract in all three languages.
    abstractKind: "scholarly",
    contributors: [{ contributorId: "shi-yanhan", role: "author", order: 1 }],
    subjectIds: ["chan-buddhism", "buddhist-studies", "sinicization-of-buddhism"],
    bookType: "monograph",
    originalLanguage: "zh-Hans",
    visibility: "public",
    recordType: "production",
  },
  {
    id: "china-development-strategy-policy-practice",
    // Work-level slug for the planned set page; the two volume pages keep
    // their existing URLs (see volumes.ts).
    slug: "china-development-strategy-policy-practice-cn",
    title: "中国发展战略与政策实践",
    subtitle: "“十五五”时期的体制机制改革与现代化路径探索",
    titleTranslations: { en: "China's Development Strategy and Policy Practice" },
    // Volume-level abstracts are in volumes.ts. No set-level abstract has
    // been supplied yet; none is written here.
    abstract: {},
    contributors: [
      { contributorId: "song-chengwen", role: "editor", order: 1 },
      { contributorId: "wu-mengzhou", role: "editor", order: 2 },
      { contributorId: "wang-xinmeng", role: "editor", order: 3 },
      { contributorId: "xu-rongli", role: "editor", order: 4 },
      { contributorId: "chen-feifei", role: "editor", order: 5 },
    ],
    subjectIds: ["development-studies", "public-policy", "institutional-reform"],
    bookType: "edited-volume",
    originalLanguage: "zh-Hans",
    visibility: "public",
    recordType: "production",
  },
  {
    id: "weight-of-institutions",
    slug: "weight-of-institutions",
    title: "The Weight of Institutions",
    subtitle: "Formalism, Organizational Communication, and Work Attitudes in Chinese Universities",
    abstract: { en: "The Weight of Institutions by Chengwen Song is a study of formalism, organizational communication and work attitudes in Chinese universities.", "zh-Hant": "宋成文所著《The Weight of Institutions》研究中國高校中的形式主義、組織傳播與工作態度。", "zh-Hans": "宋成文所著《The Weight of Institutions》研究中国高校中的形式主义、组织传播与工作态度。" },
    contributors: [{ contributorId: "song-chengwen", role: "author", order: 1, creditedAs: "Chengwen Song" }],
    subjectIds: ["higher-education", "organizational-communication", "public-administration"],
    bookType: "monograph",
    originalLanguage: "en",
    visibility: "public",
    recordType: "production",
  },
  {
    // Cover: image.panorama-sg.com/image/CHRMC_1912-2022.jpg (uploaded 2026-12-04).
    // Title, subtitle and credit line are as printed on the cover. No abstract,
    // English title or subject list has been supplied yet; none is written here.
    id: "century-of-reform-modern-china",
    slug: "century-of-reform-modern-china-1912-2022",
    title: "近代中國的百年改革史（1912–2022）",
    subtitle: "從中華民國到中華人民共和國的百年制度變革與國家治理演進",
    abstract: {},
    contributors: [
      { contributorId: "song-chengwen", role: "author", order: 1 },
      { contributorId: "liu-leyuan", role: "author", order: 2 },
    ],
    subjectIds: [],
    bookType: "monograph",
    originalLanguage: "zh-Hant",
    visibility: "public",
    recordType: "production",
  },
  {
    // Cover: image.panorama-sg.com/image/rcbp-tc.jpg. Title, credit line,
    // ISBN, page count and blurb are from the publisher's typeset text and
    // jacket. The abstract is the jacket's 內容提要 (a descriptive blurb, not
    // a confirmed scholarly abstract). No English title has been supplied.
    id: "study-of-chinese-bureaucratic-politics",
    slug: "chinese-bureaucratic-politics-study-tc",
    seriesId: "panorama-scholarly-classics",
    // Jacket copy (front flap): 研究價值 and 讀者對象.
    researchValue: [
      { term: { "zh-Hant": "政治制度" }, text: { "zh-Hant": "深入理解中國官僚政治的歷史形成與制度演變。" } },
      { term: { "zh-Hant": "政治經濟" }, text: { "zh-Hant": "考察政治權力、社會結構與經濟制度之間的相互關係。" } },
      { term: { "zh-Hant": "文獻與學術傳承" }, text: { "zh-Hant": "保存近代中國政治經濟學研究的重要文獻，為當代公共行政與國家治理研究提供歷史參照。" } },
    ],
    keywords: { "zh-Hant": ["官僚政治", "政治制度", "地主經濟", "儒家意識形態", "兩稅制", "科舉制", "士宦階層", "官僚資本"] },
    readership: { "zh-Hant": "政治學、公共管理學、歷史學、社會學及政治經濟學研究者與高校師生，以及對中國政治制度、官僚體系與國家治理感興趣的讀者。" },
    // Copyright page of the book, verbatim in substance.
    rightsStatement: { "zh-Hant": "原著《中國官僚政治研究——中國官僚政治之經濟的歷史的解析》（王亞南著，1948年首次出版）在中國香港屬公有領域。出版者不對公有領域原著主張版權。\n\n新增原創內容（學術整理內容、原創學術導讀）版權 © 2027 宋成文；排印編排版權 © 2027 全景學術集團有限公司。上述版權僅及於本版新增且依法受保護、具有獨創性的內容（例如校勘記、註釋、導讀及整理說明），不及於原著文本。" },
    title: "中國官僚政治研究",
    subtitle: "中國官僚政治之經濟的歷史的解析",
    abstract: { "zh-Hant": "《中國官僚政治研究》是著名經濟學家王亞南的代表性學術著作，初版於1948年。全書凡十七篇，立足於歷史唯物主義與政治經濟學的分析視角，系統剖析中國官僚政治的歷史淵源、制度特徵與社會經濟基礎，深入探討地主經濟、儒家意識形態、兩稅制、科舉制與士宦階層同官僚統治之間的內在結構關聯，並分析近代中國新舊官僚政治的嬗變及其與官僚資本的共生關係。作為中國官僚政治研究的開創性著作，本書對理解中國傳統政治制度、國家權力與社會經濟結構具有重要的學術價值。\n\n本校勘整理本以1948年初版為底本，參校1949年再版，遵循忠實原著、審慎校勘的原則，保留原著思想、歷史語境及繁體直排形式。全書增設學術導讀、整理凡例、學術註釋、版本沿革、校勘記及人物與術語索引，並從現代公共行政學、組織理論與制度分析的視角探討原著的學術貢獻、歷史局限及當代意義，為政治學、公共管理學、歷史學及政治經濟學研究提供重要的文獻參照。" },
    contributors: [
      { contributorId: "wang-yanan", role: "author", order: 1 },
      { contributorId: "song-chengwen", role: "editor", order: 2, roleNote: { "zh-Hant": "整理、導讀", "zh-Hans": "整理、导读", en: "edited, with an introduction" } },
    ],
    subjectIds: ["political-science", "public-administration", "political-economy", "chinese-institutional-history"],
    bookType: "monograph",
    originalLanguage: "zh-Hant",
    visibility: "public",
    recordType: "production",
  },
];
