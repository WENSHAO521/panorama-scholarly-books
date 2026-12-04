import {
  EB_Garamond,
  Source_Sans_3,
  Noto_Serif_SC,
  Noto_Serif_TC,
  Noto_Sans_SC,
  Noto_Sans_TC,
} from "next/font/google";

// EB Garamond is the book face: a Garamond revival drawn from sixteenth-century
// specimens, the type academic presses have set books in for centuries. It
// covers Latin Extended, so German and other European titles stay in one face.
// Source Sans 3 is kept for small interface text and catalogue metadata.
const garamond = EB_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-garamond",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-source-sans",
  display: "swap",
});

// CJK faces carry no Latin glyphs priority: they sit after the Latin face in
// each stack so the browser falls through to them per character.
const notoSerifSC = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-serif-sc",
  display: "swap",
});

const notoSerifTC = Noto_Serif_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-serif-tc",
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-sc",
  display: "swap",
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-tc",
  display: "swap",
});

export const fontVariables = `${garamond.variable} ${sourceSans.variable} ${notoSerifSC.variable} ${notoSerifTC.variable} ${notoSansSC.variable} ${notoSansTC.variable}`;
