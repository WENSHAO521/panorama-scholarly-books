/**
 * Stock photographs used on the site (public/images/photos/). They are
 * licensed stand-ins from Wikimedia Commons until the imprint has its own
 * photographs; each is credited on the About page.
 */
export interface PhotoCredit {
  name: string;
  subject: { en: string; "zh-Hant": string; "zh-Hans": string };
  author: string;
  source: string;
  licence: string;
  licenceUrl: string;
}

export const photoCredits: PhotoCredit[] = [
  {
    name: "reading-room-wwu",
    subject: { en: "Wilson Library reading room, Western Washington University", "zh-Hant": "西華盛頓大學威爾遜圖書館閱覽室", "zh-Hans": "西华盛顿大学威尔逊图书馆阅览室" },
    author: "Generalissima",
    source: "https://commons.wikimedia.org/wiki/File:Western_Washington_University_Wilson_library_reading_room.jpg",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  {
    name: "old-books",
    subject: { en: "A stack of old books", "zh-Hant": "一疊舊書", "zh-Hans": "一叠旧书" },
    author: "Ch. Maderthoner",
    source: "https://commons.wikimedia.org/wiki/File:Old_Books_01.JPG",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    name: "latrobe-desks",
    subject: { en: "La Trobe Reading Room desks, State Library Victoria", "zh-Hant": "維多利亞州立圖書館拉籌伯閱覽室", "zh-Hans": "维多利亚州立图书馆拉筹伯阅览室" },
    author: "Stephen Bain",
    source: "https://commons.wikimedia.org/wiki/File:SLV_Latrobe_Reading_Room_desks.jpg",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  },
  {
    name: "open-book",
    subject: { en: "An open book", "zh-Hant": "一本打開的書", "zh-Hans": "一本打开的书" },
    author: "Pengo",
    source: "https://commons.wikimedia.org/wiki/File:Section_break_01_by_Pengo.jpg",
    licence: "Public domain",
    licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
  {
    name: "nbu-reading-room",
    subject: { en: "Main reading room, New Bulgarian University Library", "zh-Hant": "新保加利亞大學圖書館主閱覽室", "zh-Hans": "新保加利亚大学图书馆主阅览室" },
    author: "НБУ фото",
    source: "https://commons.wikimedia.org/wiki/File:Main_Reading_Room_of_the_New_Bulgarian_University_Library_-_January_22,_2013.jpg",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  {
    name: "books-lamps",
    subject: { en: "Books stacked on a reading desk", "zh-Hant": "閱覽桌上疊放的書", "zh-Hans": "阅览桌上叠放的书" },
    author: "chuttersnap",
    source: "https://commons.wikimedia.org/wiki/File:Books_in_stack_with_lamps_(Unsplash).jpg",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    name: "shelves",
    subject: { en: "Books on library shelves", "zh-Hant": "圖書館書架上的書", "zh-Hans": "图书馆书架上的书" },
    author: "Glossyqueen",
    source: "https://commons.wikimedia.org/wiki/File:Books_on_shelves_(121).jpg",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  {
    name: "finland-shelves",
    subject: { en: "Shelves in the Slavic department, National Library of Finland", "zh-Hant": "芬蘭國家圖書館斯拉夫部書架", "zh-Hans": "芬兰国家图书馆斯拉夫部书架" },
    author: "Vikebe",
    source: "https://commons.wikimedia.org/wiki/File:Shelves_in_the_Slavic_department_of_the_National_Library_of_Finland_2024.jpg",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
];
