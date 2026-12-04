# Stage 4: series pages, contributor model, SEO

## P1-09 Series pages
- `/book-series/{id}/` for the 7 series in en / zh-hant / zh-hans (21 pages).
- Each page: status, title (English title as a second line on Chinese pages),
  aims and scope, accepted book types, proposal box, other series.
- Topics, series editors and editorial board appear only when recorded in
  `src/data/series.ts`. None are recorded today, so none are shown.
- Published / forthcoming titles appear only for works whose `seriesId` is set.
  No work has one today; pages say the series has no titles yet.
- The overview keeps its `#id` anchors (old links still land), shows a title
  count and links each series page. Homepage series links go to series pages.
  Book pages show a "Series" row when the work has a series.

## P1-10 Contributor model
- `src/data/authors.ts` builds author pages from `publications.contributors`
  and work credits, not from printed name strings.
- One page per person: 宋成文 and "Chengwen Song" are one page
  (`/authors/u5b8b-u6210-u6587/`) listing both works.
- One entry per work: a multi-volume work is listed once, as its set page.
- Roles (author, editor, …) come from credits. ORCID and affiliation are shown
  and put in Person JSON-LD only when recorded.
- Old URLs: `/authors/chengwen-song/` (and zh) still render the same page,
  with `canonical` to the primary URL and `noindex, follow`. Only primary
  URLs are in the sitemap.
- Book pages link every printed name (romanized, localized, alias) to the
  primary author page.

## SEO
- canonical + hreflang (en, zh-Hant, zh-Hans, x-default) on series pages, as on
  the rest of the site.
- BreadcrumbList JSON-LD on book pages (volume pages include their set),
  series pages and author pages. BookSeries JSON-LD on series pages, Person on
  author pages.

## Data to add later (not invented here)
- `seriesId` on works that belong to a series.
- Series editors, boards and topic lists, once formally appointed/published.
- ORCID iDs and affiliations of contributors, from their confirmed records.
