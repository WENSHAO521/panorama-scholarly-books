import {
  Source_Serif_4,
  Source_Sans_3,
  Noto_Serif_SC,
  Noto_Serif_TC,
  Noto_Sans_SC,
  Noto_Sans_TC,
} from "next/font/google";

// Source Serif 4: a sturdy transitional serif with an optical-size axis, the
// face the University of Chicago Press uses on its site. Headings use 600,
// as most press sites set titles with real weight. Source Sans 3 is its
// matched sans for interface text. Both cover Latin Extended.
const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-source-serif",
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

export const fontVariables = `${sourceSerif.variable} ${sourceSans.variable} ${notoSerifSC.variable} ${notoSerifTC.variable} ${notoSansSC.variable} ${notoSansTC.variable}`;
