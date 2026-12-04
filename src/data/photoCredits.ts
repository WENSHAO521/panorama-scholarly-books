/**
 * Stock photographs used on the site (public/images/photos/). All are CC0
 * or public domain on Wikimedia Commons: free for promotional use, with no
 * attribution required, so no credit line is shown on the site. This list
 * is the internal record of where each one came from; only CC0 or public
 * domain images may be added (tests/unit/redesign.test.ts checks this).
 */
export interface PhotoSource {
  name: string;
  source: string;
  licence: "CC0" | "Public domain";
}

export const photoSources: PhotoSource[] = [
  { name: "old-books", source: "https://commons.wikimedia.org/wiki/File:Old_Books_01.JPG", licence: "CC0" },
  { name: "open-book", source: "https://commons.wikimedia.org/wiki/File:Section_break_01_by_Pengo.jpg", licence: "Public domain" },
  { name: "books-lamps", source: "https://commons.wikimedia.org/wiki/File:Books_in_stack_with_lamps_(Unsplash).jpg", licence: "CC0" },
  { name: "finland-shelves", source: "https://commons.wikimedia.org/wiki/File:Shelves_in_the_Slavic_department_of_the_National_Library_of_Finland_2024.jpg", licence: "CC0" },
  { name: "ut-reading-room", source: "https://commons.wikimedia.org/wiki/File:UT_Austin_Main_Building,_Library_Reading_Room,_2025.jpg", licence: "CC0" },
  { name: "book-stack", source: "https://commons.wikimedia.org/wiki/File:Stack_of_multicolored_books_on_a_table.jpg", licence: "CC0" },
  { name: "wolf-law-library", source: "https://commons.wikimedia.org/wiki/File:Wolf_Law_Library_books.jpg", licence: "Public domain" },
  { name: "rylands-enclave", source: "https://commons.wikimedia.org/wiki/File:The_John_Rylands_Library_Reading_Room_Enclave_(49394581623).jpg", licence: "CC0" },
  { name: "rylands-hall", source: "https://commons.wikimedia.org/wiki/File:The_John_Rylands_Library_Reading_Room_(50048784892).jpg", licence: "CC0" },
  { name: "picton-reading-room", source: "https://commons.wikimedia.org/wiki/File:Liverpool_Central_Library_Picton_Reading_Room_(49004383957).jpg", licence: "CC0" },
  { name: "portugal-reading-room", source: "https://commons.wikimedia.org/wiki/File:20191128_National_Library_Portugal_Reading_Room.jpg", licence: "CC0" },
];
