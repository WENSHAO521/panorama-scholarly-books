import type { Contributor } from "@/domain/publishing/types";

/**
 * Contributors with stable ids. A person appears once, whatever role they
 * play on each title (roles live on ContributorCredit). Aliases, ORCID iDs,
 * affiliations and portraits are entered only from confirmed records.
 */
export const contributors: Contributor[] = [
  {
    id: "shi-yanhan",
    slug: "u91ca-u5ef6-u6657",
    displayName: "释延晗",
    localizedNames: { "zh-Hans": "释延晗", "zh-Hant": "釋延晗" },
    romanizedName: "Shi Yanhan",
    biography: { en: "Shi Yanhan is a native of Luoyang, Henan Province, and a postgraduate of Henan University of Science and Technology and the Jiechuang Buddhist Studies Institute. He took monastic vows at Shaolin Monastery on Mount Song, received novice precepts at Pingxing Monastery on Mount Taimu, and received full ordination at the Tianzhong Hall of Nanhai Chan Monastery. He currently lectures at Hanshan College, Jiangsu Buddhist Academy. His research focuses on East Asian Chan Buddhist literature and thought.", "zh-Hant": "釋延晗，河南洛陽人，河南科技大學與戒幢佛學研究所研究生；祝髮於嵩山少林寺；學戒於太姥山平興寺；具戒於南海禪寺天中堂；現為江蘇佛學院寒山學院講師；主要研究方向為東亞禪宗文獻與思想。", "zh-Hans": "释延晗，河南洛阳人，河南科技大学与戒幢佛学研究所研究生；祝发于嵩山少林寺；学戒于太姥山平兴寺；具戒于南海禅寺天中堂；现为江苏佛学院寒山学院讲师；主要研究方向为东亚禅宗文献与思想。" },
    visibility: "public",
    recordType: "production",
  },
  {
    // Credited as 宋成文 on the Chinese set and as "Chengwen Song" on
    // The Weight of Institutions; the site's romanization table already
    // records these as one person.
    id: "song-chengwen",
    slug: "u5b8b-u6210-u6587",
    displayName: "宋成文",
    romanizedName: "Chengwen Song",
    // Biography as printed on the back flap of 中國官僚政治研究 (zh-Hant only).
    biography: { "zh-Hant": "宋成文（1996—），黑龍江方正人，公共管理學博士。主要從事公共管理、國家治理、公共政策與制度分析研究，涵蓋組織行為、制度變遷、行政體制改革與公共部門管理，並關注中國政治行政思想與制度演變的歷史脈絡。在本書中負責文獻整理、版本校勘及學術導讀。" },
    visibility: "public",
    recordType: "production",
  },
  { id: "wu-mengzhou", slug: "u5434-u68a6-u821f", displayName: "吴梦舟", romanizedName: "Mengzhou Wu", visibility: "public", recordType: "production" },
  { id: "wang-xinmeng", slug: "u738b-u6615-u840c", displayName: "王昕萌", romanizedName: "Xinmeng Wang", visibility: "public", recordType: "production" },
  { id: "xu-rongli", slug: "u5f90-u8363-u5229", displayName: "徐荣利", romanizedName: "Rongli Xu", visibility: "public", recordType: "production" },
  { id: "chen-feifei", slug: "u9648-u970f-u970f", displayName: "陈霏霏", romanizedName: "Feifei Chen", visibility: "public", recordType: "production" },
  // Co-author of 近代中國的百年改革史（1912–2022）, credited as 劉樂源 on the
  // cover. Romanized as Hanyu Pinyin, given name first like the other
  // contributors (樂 read lè), at the publisher's request (2026-12-05).
  // No biography yet.
  { id: "liu-leyuan", slug: "u5289-u6a02-u6e90", displayName: "劉樂源", localizedNames: { "zh-Hant": "劉樂源", "zh-Hans": "刘乐源" }, romanizedName: "Leyuan Liu", visibility: "public", recordType: "production" },
  {
    // Author of 中國官僚政治研究 (1948); biography as printed on the back flap.
    id: "wang-yanan",
    slug: "u738b-u4e9e-u5357",
    displayName: "王亞南",
    localizedNames: { "zh-Hant": "王亞南", "zh-Hans": "王亚南" },
    biography: { "zh-Hant": "王亞南（1901—1969），湖北黃岡人，著名馬克思主義經濟學家、教育家。曾任廈門大學校長、中國科學院哲學社會科學部委員，與郭大力合作完成《資本論》全三卷的首次中文翻譯。長期從事政治經濟學、中國經濟史及社會制度研究，代表著作有《中國經濟原論》《中國官僚政治研究》《中國地主經濟封建制度論綱》等，為中國馬克思主義政治經濟學研究的重要奠基者之一。" },
    visibility: "public",
    recordType: "production",
  },
];
