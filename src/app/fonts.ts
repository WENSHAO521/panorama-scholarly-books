import {
  Hanken_Grotesk,
  Newsreader,
  Noto_Serif_SC,
  Noto_Serif_TC,
  Noto_Sans_SC,
  Noto_Sans_TC,
} from "next/font/google";

// Two voices. The sans is the publisher speaking: headings, navigation,
// guidance, data. The serif is the books speaking: titles, abstracts,
// contents and citations.
const sans = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-hanken",
  display: "swap",
});

const serif = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

// CJK faces sit after the Latin face in each stack, so the browser falls
// through to them per character.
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

export const fontVariables = `${sans.variable} ${serif.variable} ${notoSerifSC.variable} ${notoSerifTC.variable} ${notoSansSC.variable} ${notoSansTC.variable}`;
