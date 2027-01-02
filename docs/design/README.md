# Panorama Scholarly Books: Redesign Notes

## January 2027: the bound book (current)

This section describes the site as it is now. The sections below it are the record of earlier designs.

**Idea.** Pages are white. Colour comes only from binding cloth: each work has one cloth (`src/data/cloth.ts`, at least 6.4:1 against white text) and it appears wherever that title is shown. A new work without an entry uses the default cloth. The publisher speaks in sans (Hanken Grotesk, Noto Sans), the books in serif (Newsreader, Noto Serif).

**Shape.** Controls are pills. Surfaces have 18px or 26px corners. Covers keep a near-square edge. Main buttons are ink. Crimson is for links, the selected state, focus and the logo.

**Building blocks**

| Piece | File | Use |
|---|---|---|
| Book with real thickness (from the page count) | `Book3D.tsx` | home, book page, cards, lists |
| Cloth stage and tile | `.cloth`, `.cloth-tile` | home hero, book page, cards |
| Page opening, optional wide photo | `PageHeader.tsx` | photo only on pages about the house |
| Index beside long text | `SectionNav.tsx` (`DocLayout`, `DocSection`) | book page, guidelines, fees, policies, FAQ, about |
| Folding rows | `details.fold` | FAQ, catalogue filters |
| Submission checklist | `SubmissionChecklist.tsx` | author guidelines; ticks stay on the device |

**Motion** comes from published components, adapted in `src/components/motion/` and listed in `THIRD_PARTY_NOTICES.md`. Use one of these before writing a new effect. Content is always in the server HTML and visible without JavaScript, and `prefers-reduced-motion` turns movement off.

This document covers the redesign brief stages A–F (audit, direction, foundations, components, states, handoff). The design is implemented in code, so the running site is the reference. Every token and component named here exists in `src/`.

---

## A. Audit of the previous site

**Kept (brand equity)**
- The Panorama mark (three offset rectangles), kept exactly as is: original shape and original colours (#1A1A1A, #4A4A4A, #8E8E8E). The logo is never recoloured to match the site palette.
- A serif-led editorial voice, ruled lists and generous margins.
- Trilingual routing (`/`, `/zh-hant`, `/zh-hans`) and per-string localisation.
- The scholarly safeguards already in place: `citationEligible` gating for Google Scholar tags, JSON-LD and the sitemap.

**Problems found**

| Area | Issue |
|---|---|
| Content integrity | 11 of 12 catalogue entries were development fixtures with non-real authors, ISBNs (`978-3-987650-…`) and DOIs. They were shown publicly as "Published", next to the one real title. |
| Navigation | 10 top-level links plus a CTA. Nothing was grouped, and the full nav only appeared at ≥1280px. |
| Visual | The palette was pure greyscale (#111 / #555 / #888). #888 on white is 3.5:1, which fails AA for body text. Small serif uppercase was used for UI labels. |
| Homepage | The hero filled the viewport but held only a wordmark. Pricing bundles and long legal notices sat on the homepage, so it read like a sales page. |
| Book page | The metadata table was 12px. Covers were forced into a 2:3 crop. There was one citation style and no copy action. Section navigation was missing. |
| Catalogue | Eight filter tabs for types that mostly had no real books. There was no "few titles" state. |
| Accessibility | No skip link, no visible custom focus style, the language dropdown used `listbox` semantics on links, and there was no reduced-motion handling. |

## B. Directions explored

| | **A: Academic Editorial Minimalism** (chosen) | B: Contemporary Scholarly Publishing |
|---|---|---|
| Type | Source Serif 4 (opsz) for display and reading, with Source Sans 3 for UI | Sans-led (Inter) with serif only for book titles |
| Grid | 12 columns with asymmetric 4/8 and 5/7 splits and hairline rules | Even 3–4 column card modules |
| Colour | Kinari paper, Fukamidori green, Rikyūnezumi and Seiji for hierarchy | White surfaces with green as an accent and tinted cards |
| Rhythm | Long vertical sections separated by rules and plenty of white space | Dense, card-driven sections |
| Covers | Real aspect ratio, a "book on a shelf" stage, drop shadow | Uniformly cropped tiles |
| Few books | Wide catalogue-record entries with typography carrying the page | Grid looks empty |

Direction A was chosen because it handles a 1-book catalogue gracefully, fits the Japanese-minimal brief, and avoids looking like a store.

## C. Foundations (`src/app/globals.css`)

### Colour tokens: Japanese Modern Editorial (和紙と深緑)

| Token | Hex | Japanese colour | Use | Contrast on Kinari |
|---|---|---|---|---|
| `paper` | #FBFAF5 | 生成り Kinari | page background | n/a |
| `surface` | #FFFFFC | 胡粉 Gofun | inputs, dialogs, cards | n/a |
| `stone-soft` | #F5F3EC | Kinari (half step deeper) | alternate sections, notices, table stripes | n/a |
| `stone` | #F1EFE6 | Kinari (deeper) | quiet panels, book "shelf" | n/a |
| `ink` | #3A3937 | 濃墨 Koi-zumi | headings | 11.0:1 |
| `ink-2` | #595857 | 墨 Sumi | body text | 6.8:1 |
| `ink-3` | #666B5E | 利休鼠 (deepened) | metadata | 5.3:1 |
| `rikyu` / `line-strong` | #888E7E | 利休鼠 Rikyūnezumi | rules, control borders, hero graphic; never small text | 3.2:1 (non-text) |
| `brand` | #244A3C | 深緑 Fukamidori (muted) | brand, buttons, links, footer | 9.5:1 |
| `accent` | #7EBEA5 | 青磁 Seiji | markers, rules, active indicators; never text | 2.1:1 (decorative) |
| `accent-ink` | #3D7A62 | 青磁 (deepened) | small celadon text such as numerals | 4.8:1 |
| `line` | #E9E4D4 | 灰白色 Haihakushoku | hairlines and borders | n/a |
| `on-brand-2` | #B8C9BF | n/a | secondary text on the green footer | 5.7:1 on brand |

Rules: no pure white or black; no saturated green or blue buttons; no traditional patterns used as decoration; colour is never the only signal.

### Corners and elevation

Corners are restrained: book covers 2px, tags 4px, buttons and inputs 8px, the few framed panels (dialog, citation block, notices) 12px, and the homepage book stage 16px. Content is separated by hairlines and white space rather than cards. Shadows are used only on book covers and on overlays (search dialog, language menu); there are no hover shadows.

### Type

| Class | Family | Size | Notes |
|---|---|---|---|
| `type-display` | Serif 400 | clamp 40→60px | hero only |
| `type-h1` | Serif 500 | clamp 34→52px | page titles |
| `type-h2` | Serif 500 | clamp 26→36px | sections |
| `type-h3` | Serif 500 | 20px | sub-sections |
| `lede` | Serif | 18→21px | introductions |
| `prose-reading` | Serif | 17px / 1.75, max 68ch | abstracts, bios, policies |
| `eyebrow` | Sans 400, sentence case, muted | 14px | section labels; no caps or tracking in any language |
| `meta` | Sans | 14px | metadata |

CJK falls back per character to Noto Serif/Sans SC or TC. Language-tagged elements (`lang="zh-Hans"` on a Simplified-Chinese title shown on a Traditional page) keep their correct glyph set. CJK text gets a line-height of 1.85–1.95 and headings 1.3–1.4. German uses `hyphens: auto`, and Source Serif and Sans load the `latin-ext` subsets.

### Layout and spacing
- 1200px content width with 20px gutters on mobile and 32px from tablet up (`.site-container`). Reading column is 760px (`<Container narrow>`).
- The grid is 12 columns on desktop and a single column on mobile, with 2-up book grids. Spacing follows Tailwind's 4px scale, and sections use 64/96px vertical rhythm.
- Book covers always render at their intrinsic ratio (`coverSize` on the book record), and are never cropped.

## D. Components

| Component | File | States |
|---|---|---|
| Header / nav | `components/Nav.tsx` | default, hover (line underline), current (gold underline + `aria-current`), focus ring, sticky with a hairline after scroll, menu sheet below 1280px |
| Search dialog | `components/SearchDialog.tsx` | native `<dialog>`, opened with `/`; states for empty hint, results (live count), no results, and "see all results" (routes to `/books/?q=`) |
| Language menu | `components/LanguageMenu.tsx` | compact `EN / 繁 / 简` disclosure with native-name options and a check on the current language; inline segmented variant in the mobile menu |
| Buttons | `.btn-primary`, `.btn-secondary`, `.btn-quiet`, `.btn-on-dark`, `.btn-sm` | hover, active, focus-visible, disabled (`:disabled` or `aria-disabled`); minimum height 44px |
| Links | `.link`, `.link-arrow` | underline colour shifts on hover; the arrow nudges 3px |
| Tag | `.tag` | static labels and removable filter chips |
| Book card / entry | `components/BookCard.tsx` | grid card (cover on a stone "shelf", lifts on hover) and a wide entry for ≤2 results |
| Book cover | `components/BookCover.tsx` | real image, or a typographic placeholder for real titles with no cover |
| Citation block | `components/CiteBlock.tsx` | PSG / APA 7 / BibTeX tabs (arrow keys); copy states idle → copied (announced) → failed (text auto-selected with a hint) |
| Monogram | `components/Monogram.tsx` | initials or the last two CJK characters, used instead of a portrait. Photos are never generated. |
| Page header | `components/PageHeader.tsx` | eyebrow, title, lede, slot |

Loading states are not designed because the site is static and nothing loads asynchronously.

## E. Page patterns

- **Home:** hero (positioning line + intro + two actions, and a brand colophon listing the real fields of publication); latest publication; book series (all open for proposals, with no invented volumes); Publishing with Panorama (four pillars plus the ISBN notice); news; footer. The featured block switches from wide entries (≤2 books) to a 4-up grid automatically.
- **Catalogue:** search, plus subject / language / type filters and sort (shown once there are more than 3 titles). Includes a live result count, removable chips, an empty state with reset, and wide entries when results are ≤2. State is kept in the URL (`?q=&subject=&lang=&type=&sort=`).
- **Book detail:** breadcrumb; cover with formats and access (download buttons appear *only* when `pdfUrl` / `epubUrl` exist); title, subtitle, English title translation, contributors (romanised on English pages), subjects, a short description, key facts (ISBN, eISBN, DOI only when present), and actions. Below that: an "On this page" rail (sticky on desktop, chip row on mobile), Description, Contents, About the Author, Publication Details + licence, Cite, and Related (hidden when there are none).
- **Authors, Series, Publish With Us, About, Policies, Contact:** the same tokens, eyebrow/heading hierarchy and gold list markers, with long-form text kept within the reading measure.

## F. Content rules enforced in code

- `catalogue` in `src/data/books.ts` excludes every entry without `citationEligible: true`. Sample entries get no pages, search results, sitemap entries or author profiles.
- To test dense layouts, run `NEXT_PUBLIC_SHOW_SAMPLE_BOOKS=1 npm run build`. Each sample then carries a visible **"Sample data — not a real publication"** badge.
- News items (`src/data/news.ts`) and series (`src/data/series.ts`) hold only real, verifiable statements.

## Responsiveness and accessibility checks

- Verified at 390, 768, 1024, 1280 and 1440px with no horizontal overflow (Playwright, `scrollWidth − innerWidth = 0`).
- German stress test: nav labels such as "Autorinnen und Autoren" and "Mit uns veröffentlichen" fit from 1280px. Below that the menu sheet is used, and type is never shrunk to fit.
- Skip link, visible 2px focus ring, `aria-current` on nav, a labelled search dialog, live regions for result counts and copy status, and colour never used as the only signal (chips carry text, the active nav item carries an underline).
- `prefers-reduced-motion` disables transitions and smooth scroll.

## Figma handoff mapping

Code is the source of truth. A Figma library should mirror these names one-to-one:

| Figma page | Source |
|---|---|
| 01 Design Principles | this document, sections A–B |
| 02 Brand & Foundations | the colour and type tables above; logo in `components/Logo.tsx` |
| 03 Design Tokens | the `@theme` block in `globals.css` (Figma variables: `color/paper`, `color/ink-2`, …) |
| 04 Components | the table in section D (variants = the states listed) |
| 05/06 Desktop & Mobile Screens | live pages at 1440 / 390 |
| 07 Prototype | flows: Home → Book; Search → Results; Language switch; Mobile menu |
| 08 Developer Handoff | this file |

## Reference screenshots

`docs/design/screens/` contains production-build captures at 1440px and 390px: home (EN and 简体), book detail, catalogue and Publish With Us. Regenerate them after visual changes.

## E. Unslop pass (November 2026)

A second pass with the unslop process (Damir Sokolovsky, CC BY 4.0) kept the palette, type and section order and removed what read as template: uppercase tracked labels, italic headline emphasis, the decorative three-square hero graphic, arrows on every link, the bluish alternate background, Title Case copy and 600 weights. English interface copy is sentence case; lookup keys in `lib/i18nLabels.ts` and `data/series.ts` stay Title Case and are sentence-cased on display.

- **Moment:** the homepage hero shows the latest real cover as a bound book on a shelf (`.book-stage`, `.book-object`).
- **Signature:** catalogue records set like a colophon page (`.colophon`): muted label, value, hairline.
- **Secondary actions** are a raised neutral with a hairline; green is kept for the one primary action.
- **Motion:** one easing curve, `cubic-bezier(0.22, 1, 0.36, 1)`, one entrance on the homepage hero, no hover lifts.

## G. Homepage restructure (December 2026)

The homepage is now organised around the questions authors ask before sending a proposal. Palette, type families, logo and the other pages are unchanged.

- **Hero:** the headline rests at the base of the first screen (`.type-hero`), with *Submit a book proposal* as the one primary action and the latest cover at its true ratio beside it (`.hero-cover`).
- **Latest publication:** the catalogue record, set as a colophon, with a contents excerpt. Further titles appear as a card row once the catalogue has more than one book.
- **Five questions authors ask:** assessment, response time, ISBN, open access and fees (`.type-question`). Every answer restates published guidelines or policies.
- **Series index:** the seven series as a table of name and accepted book types (`.series-index`).
- **Close:** a stone band with the books editorial office email (`.send-mail`) and the author guidelines.
- Removed from the homepage: the subject-areas row, the four "pillars" and the news list (their facts now sit in the questions and the series index; `data/news.ts` is kept).

## H. Publisher redesign (December 2026)

A full redesign with the unslop process (Damir Sokolovsky, CC BY 4.0), asked for as "make it look like a book publisher's website". It replaces the palette and Latin type of sections C and E; the logo, content and page structure are kept.

- **Direction.** Character: learned, steady, bookish. World: the printed book, its paper, ink and the cinnabar seal on a Chinese colophon.
- **Palette.** Uncoated paper `#f7f5ef`, warm black ink `#1e1c19` for text and actions, and one accent, cinnabar `seal #a3321e`, used only for rubrics, the current nav item, forthcoming status and link hover. The green is retired; the footer is set in ink.
- **Type.** EB Garamond for Latin headings and reading text (body 18px), Noto Serif TC/SC for Chinese, Source Sans 3 for interface text and metadata.
- **Signature.** The 文武線 (`.rule-ww`), the thick-and-thin double rule of traditionally printed Chinese books, opens every page header and homepage section, and the footer. Section labels above it are cinnabar rubrics (`.rubric`).
- **Moment.** The homepage opens with the whole list on one shelf (`.shelf-row`): every real cover at one height and its true ratio, standing on a ledge, published and forthcoming together.
- **Homepage order.** Opening line and shelf, latest publication (cover, jacket copy, colophon, contents), book series, five questions authors ask, proposal close.
- **Inner pages.** Square corners (controls 4px), secondary buttons outlined in ink, pricing packages as ruled columns with no highlighted card or badge, tables without zebra stripes or boxes, side-stripe notices replaced by ruled notes, manuscript requirements as a ruled list, small grey serif text raised to 16–18px in `ink-2`.
- **Book detail.** One filled action, citation as an outlined button, sample chapter and order enquiry as text links. Subject areas are translated on Chinese pages (`subjectLabel` in `lib/i18nLabels.ts`).
- **Type scale.** Ten named steps in `@theme` (`text-caption` … `text-display`), and no pixel sizes in components: caption 14 · meta 15 · ui 16 · body 17–18 · lead 20 · h4 24 · h3 30 · h2 40 · h1 52 · display 72. Nothing a reader needs is below 15px; reading text is 18px on desktop and 17px on phones in every language; sans interface text (nav, buttons, table cells) is 16px; headings step by about 1.25. Chinese text on `text-body` and `text-lead` gets extra leading.

## I. International press redesign (December 2026)

Rebuilt after studying university and independent presses, taking one strength from each. It replaces the paper/ink/cinnabar palette and EB Garamond of section H; the type scale of section H stays.

| Taken from | What we use |
| --- | --- |
| University of Chicago Press | Featured-title hero; Source Serif headings |
| Yale, Columbia | Search field in the masthead; tabs over a cover grid |
| Verso | Section headers on a 3px brand rule with a "see all" link (`.section-bar`) |
| Brill | Book series as a numbered index |
| De Gruyter Brill, OUP | "Publish with us" routes by reader |
| Fitzcarraldo, CUHK Press | Covers on grey tiles (`.cover-tile`) |
| All of them | White pages, a dark utility bar, the main nav on its own row |

- **Palette.** White paper, ink `#15171c`, one brand colour, Panorama crimson `#a31f34` (from the mark on the covers), used for the primary button, rubrics, the active nav item, section rules and links. The footer is ink.
- **Type.** Source Serif 4 (headings 600) and Source Sans 3; Noto Serif/Sans TC and SC for Chinese.
- **Header.** Three tiers on desktop: dark utility bar (secondary links, language), masthead (logo, search field, "Submit a proposal"), nav row. On phones a single sticky bar with search and a menu sheet.
- **Inner pages, one pattern.** A grey page band (`bg-stone-soft`) with the crimson tab, rubric, h1 and lede; below it a 12-column grid with a sticky left index (crimson top rule) and the text in columns 5–12. Every h2 sits on a 3px crimson rule. Lists are ruled lines, not boxes; notices and contact blocks are plain stone-soft panels with no border or radius.
- **Pages.** Catalogue: left refine panel (search, subject, language, type, sort). Book detail: cover on a stone panel. Policies: a numbered grid of the six policies; each policy page lists the others in its left index. Contact: inquiry types as a tile grid, the form on a stone panel. 404: `app/global-not-found.tsx` (needs `experimental.globalNotFound`), with the message in all three languages.
