# PSG Universal Scholarly Indexing 1.0

How every public book page is made crawlable and described to scholarly
indexes (Google Scholar and others). One mechanism for all titles; no title
has its own rules in code.

## Where it lives

| Part | File |
|---|---|
| Record, Highwire, Dublin Core, Schema.org generation | `src/domain/publishing/scholarly.ts` |
| Used by the book pages (all three languages) | `src/lib/bookMetadata.ts` |
| Data switches | `BookWork.abstractKind`, `BookVolume.abstractKind`, `BookEdition.indexing` in `src/domain/publishing/types.ts` |
| Data checks (CI, before build) | `validatePublicationSet` → `npm run validate:publications` |
| Export checks (CI, after build) | `scripts/validate-scholarly.ts` → `npm run validate:scholarly` |
| Unit tests | `tests/unit/scholarly.test.ts` |

## Data switches (all optional)

- `abstractKind: "scholarly"` on a work (or on a volume with its own abstract):
  the publisher confirms the overview is a formal, complete abstract. Only then
  is it emitted as `dcterms.abstract`, Schema.org `abstract` and
  `citation_abstract_html_url`. Unset = descriptive: emitted as
  `DC.description` / Schema.org `description` only. The page shows the same
  text either way; nothing on screen changes.
- `indexing.siteScholarly` (default **true**): emit Highwire and Dublin Core
  tags for this edition. Set `false` to opt a title out.
- `indexing.googleBooks` (default **false**) and `indexing.googleBooksUrl`:
  the title is distributed through Google Books / Google Play Books. Recorded
  only; it never changes the site's own metadata, and the site never requires it.

Open access and commercial sale are not switches: they follow from the
products (`accessModel`, `availability`, `download`, `canPublicDownload`).

## What a page gets

| Condition | Highwire + Dublin Core | Schema.org Book JSON-LD |
|---|---|---|
| Public, published, `citationEligible`, site indexing on, has a creator and a year | yes | yes, with date and ISBNs |
| Forthcoming | no | yes, `creativeWorkStatus: Forthcoming`, no date or ISBN |
| Site indexing off / not citation-eligible | no | yes |

Highwire: `citation_title`, `citation_author` (authors, else editors),
`citation_publication_date` (YYYY or YYYY/MM/DD), `citation_publisher`,
`citation_language`, `citation_isbn` (every assigned ISBN, print first),
`citation_doi` (if any), `citation_keywords`, `citation_abstract_html_url`
(formal abstract only), `citation_pdf_url` and
`citation_fulltext_world_readable` (authorised open-access PDF only). Chapters
use `citation_inbook_title`, `citation_firstpage`, `citation_lastpage`. No
journal tag is ever produced.

Dublin Core: `DC.title`, `DC.creator`, `DC.publisher`, `DC.date`,
`DC.language`, `DC.type` (`Text` + `Book` / `Book chapter`), `DC.identifier`
(`urn:isbn:…`, DOI URL), `DC.description`, `dcterms.abstract`.

## Standards and Google Scholar support (checked 2026-12-05)

- Google Scholar's inclusion guidelines name Highwire Press tags first and
  Dublin Core "as a last resort"; both are emitted, Highwire takes precedence.
  Minimum: title, at least one author, publication date.
- Scholar asks for the full text or the complete author-written abstract to
  be visible on the page without login; bare bibliographic records "will not
  be considered". A title without a formal abstract is still tagged (the
  publisher may choose bibliographic-only), but its chance of inclusion is low.
- Scholar says it "indexes mostly scholarly articles" and "automatically
  includes scholarly works from Google Book Search". For books, Google Books is
  the documented route; site tags are a supported but not guaranteed one.
- `citation_pdf_url` must point to a file in the same directory as the page.
  Authorised downloads currently live under `/downloads/`, so an open-access
  PDF would be tagged but may not be picked up until files move next to the
  book page.
- `citation_inbook_title` is a widely used Highwire tag but not listed in
  Scholar's page. No chapter has its own page yet.
- Schema.org `Book`, `Chapter`, `abstract`, `workExample`/`bookFormat` follow
  https://schema.org/Book.

## Crawl checks run in CI

`validate:scholarly` fails the build if any public book page, in any
language: is missing from the export, is noindex, has a wrong canonical or
hreflang, is missing from `sitemap.xml`, is not reachable from the homepage in
≤10 HTML links, has tags that differ from the records, carries journal tags,
names an unauthorised PDF, lacks valid Book JSON-LD, marks a non-scholarly text
as abstract, or shows a formal abstract truncated, missing or inside a hidden
element. It also fails if `robots.txt` blocks book pages for `*`/Googlebot,
`_headers` sends `X-Robots-Tag: noindex`, or a sitemap URL is not a real
indexable page. The per-book report appears in the Actions job summary.

## Adding a title

Add its work, edition, volume(s) and products as before. Nothing else is
needed for indexing. If the overview is a formal abstract, add
`abstractKind: "scholarly"`. CI then generates and checks everything.

## Outside the repository (Cloudflare)

Cloudflare settings are not in this repository. Keep: no WAF/custom rule that
challenges or blocks verified bots (Googlebot is a Cloudflare verified bot);
Bot Fight Mode / Super Bot Fight Mode set to allow verified bots; no
"managed robots.txt" that adds `Disallow` for Googlebot. A live check from
2026-12-05 with a Googlebot user agent got 200 for book pages, robots.txt and
sitemap.xml, 404 for an unknown book and no `X-Robots-Tag` header (real
Googlebot is recognised by IP, so this check cannot prove Cloudflare's
treatment of Google itself; Google Search Console's URL Inspection can).

Crawlable and correctly tagged ≠ eligible ≠ included. Whether and when
Google Scholar lists a title is decided by Google.
