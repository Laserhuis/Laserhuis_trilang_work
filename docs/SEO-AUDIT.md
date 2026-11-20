# Laserhuis SEO audit — 2026-11-19

Checked: the code on `main` (commit 4e41578), a local production build (`npm run build`), and the live site
`https://www.laserhuis.com` fetched with a Googlebot user agent.

Sorted by impact. **P1** items stop Google from ranking pages at all; fix them first.

## Status — 2026-11-20 (branch `seo/audit`, not deployed yet)

| # | Item | Status |
|---|---|---|
| 1 | One host (www) everywhere | Done: `src/lib/site.js` |
| 2 | Prerender every route | Done: 375 pages (125 per language) |
| 3 | Real 404 | Done: `NotFound` page + `dist/404.html`; check on Vercel after deploy |
| 4 | Logo, favicon, OG image | Done: generated placeholders in `public/`; replace with official artwork if wanted |
| 5 | Sitemap | Done: generated at build, 372 URLs with hreflang alternates |
| 6 | Language URLs | Done: `/`, `/nl/…`, `/fr/…` with hreflang + x-default, translated titles and descriptions (`src/data/seoPages.js`) |
| 7 | Structured data | Done: Organization/WebSite, BreadcrumbList, HowTo with dateModified, ItemList, Product (+ Review only for the hands-on Kintix test). **Not done:** VideoObject (needs upload dates) |
| 8 | Prerendered content & internal links | Done: site nav + language links on every page, settings table, tutorial/review/brand/gallery lists, related tutorials |
| 9 | Authors & dates | Partly: "Last updated" from git history. **Needs you:** a named author with a short bio, and hands-on reviews of the 7 machines that only have spec overviews |
| 10 | JavaScript size | Done: main bundle 324 → 121 kB gzip, gallery 704 → 168 kB gzip |
| 11 | Images | Partly: gallery covers moved to WebP files, tutorial photos recompressed (−1.9 MB). **Needs you:** the 4 SainSmart photos (`sainsmart_hero_*`, `sainsmart_extension_*`, `nano_blue_bits_*`, `ender3_v3_printer_*`) are corrupted (in git since the first commit, broken on the live site too). Upload the originals again. |
| 12 | Cleanup | Done: keywords meta removed, robots `Host:` removed, duplicate routes redirect, titles shortened. The AI Studio `fetch` script in `index.html` is still there (harmless) |

Still open beyond this list: the tutorial pages show the tutorials hub `<h1>` behind the modal in the app. Google's first HTML has the right `<h1>`, but a dedicated tutorial page layout would be stronger.

---

## P1 — Blocking problems

### 1. Every canonical, sitemap and OG URL points to the wrong host
`https://laserhuis.com/*` returns **308 → `https://www.laserhuis.com/*`**, but the site tells Google
the opposite:

- `<link rel="canonical">` in `index.html`, `PageSEO.jsx` and `prerender.js` → `https://laserhuis.com/...`
- `public/sitemap.xml` → all 22 `<loc>` on `https://laserhuis.com/...`
- `robots.txt` `Sitemap:` and `og:url` → non-www

So every canonical points at a URL that redirects back. Google gets contradictory signals, and
Search Console reports "Page with redirect" / "Alternate page with proper canonical".

**Fix:** pick one host (simplest: keep www, since Vercel already redirects to it) and use one
`SITE_URL` constant everywhere. Or switch the Vercel domain so the bare domain is primary.

### 2. Most pages are served to Google as a copy of the homepage
Prerendering only covers 10 hub pages and 103 tutorials. Every other URL gets the homepage HTML
(same title, same description, **canonical = homepage**) until JavaScript runs:

| URL | What Googlebot gets first |
|---|---|
| `/gallery`, `/videos`, `/compare` | Homepage title + canonical `https://laserhuis.com` |
| `/reviews/xtool-d1-pro-20w` (all 7 review slugs in the sitemap) | Homepage |
| `/sainsmart/cnc-calculator` | Homepage |
| `/does-not-exist` | **200 + homepage** (soft 404) |

Google may render the JS later, but the first-wave HTML says "this is a duplicate of the
homepage", and that usually wins. The review pages are the most valuable pages here for buyer
searches ("xtool d1 pro review"), and they are exactly the ones missing.

**Fix:** add every route to `prerender.js`: gallery, videos, compare, the CNC calculator, every
review slug (with `Review` + `Product` JSON-LD), and the brand pages. Generate the list from the
data files so it never goes stale.

### 3. Unknown URLs return 200 with the homepage (soft 404s)
`vercel.json` rewrites everything to `/index.html`, and the router has `path="*" → <Home/>`. Typos,
old links and broken assets (see #4) all look like valid duplicate homepages.

**Fix:** a real `NotFound` page with `<meta name="robots" content="noindex">`, plus a static
`404.html` so Vercel sends a true 404 status. Limit the SPA rewrite to known routes.

### 4. Files referenced in metadata don't exist
`/og-image.jpg`, `/logo.png` and `/favicon.ico` return the homepage HTML (200, text/html), not
images. So:
- Social shares (Facebook groups are a key channel) have **no preview image**.
- Organization JSON-LD has an invalid `logo`, so no logo in Google's knowledge panel.
- There is no favicon in Google's mobile results.

**Fix:** add `public/og-image.jpg` (1200×630), `public/logo.png` (≥112×112, square),
`favicon.ico`/`icon.svg`/`apple-touch-icon.png`, and link them in `index.html`.

### 5. Over 100 tutorial pages are missing from the sitemap
The sitemap lists 22 URLs. The 103 prerendered `/tutorials/<id>` pages (the deepest content on the
site, each with HowTo steps and parameters) are not in it.

**Fix:** generate `sitemap.xml` at build time from the route list (base + tutorials + reviews), with
real `lastmod` dates. Drop `changefreq`/`priority` (Google ignores them).

---

## P2 — Big growth opportunities

### 6. The site is in three languages, but Google only ever sees English
NL and FR are picked from `localStorage` / `navigator.language` on the same URL. Googlebot crawls
without either, so **all Dutch and French content is invisible to Google**. `PageSEO.jsx` even
removes hreflang tags on purpose. `index.html` is hard-coded `lang="en"`.

Because of the name, Laserhuis's natural market is NL/BE, and Dutch laser queries have far less
competition than English ones. This is probably the single largest growth lever.

**Fix:** language in the URL: `/` (en), `/nl/...`, `/fr/...`. Prerender each language with
translated title, description and content, set `<html lang>`, and add reciprocal
`hreflang` + `x-default` tags. The translations already exist (`TUTORIAL_TRANSLATIONS`,
`TRANSLATIONS`, `brandTranslations`), so most of the work is routing and prerendering.

### 7. Structured data is thin
- Present: WebSite + Organization (with a broken logo) and HowTo on tutorials.
- Missing:
  - `Review` / `Product` with `reviewRating` on review pages (star snippets)
  - `BreadcrumbList` on all deep pages
  - `FAQPage` where FAQs exist
  - `VideoObject` on `/videos`
  - `ItemList` on hub pages
- HowTo rich results are no longer shown by Google, but HowTo markup still helps Google
  understand the page. The higher-value additions are `Article` (with `author`, `datePublished`,
  `dateModified`) and breadcrumbs.
- `SearchAction` targets `/tutorials?search=`. Check that the page actually reads `?search=`;
  if not, remove it.

### 8. Prerendered HTML has no internal links
Tutorial pages prerender with no header, footer, breadcrumbs or "related tutorials". Hub pages
(`/tutorials`, `/materials`) prerender as a single paragraph, not as a list of linked cards.
Google finds pages and passes ranking through links in that first HTML.

**Fix:**
- Prerender the nav and footer links on every page.
- Prerender `/tutorials` with all tutorial links (title + summary).
- Prerender `/materials` with the settings table as real HTML. That table is unique data and
  strong content for searches like "lightburn settings plywood 10w".
- Add breadcrumbs and 3–6 related links per tutorial and review.

### 9. E-E-A-T: no real authors or dates
Tutorials and reviews have no visible author, publish date or update date. About says
"engineering team" but names no one. For "best laser engraver" and "X review" searches,
Google weighs first-hand experience heavily.

**Fix:**
- Add a named author with a short bio page, `datePublished` / `dateModified`, and a "how we test"
  link on every review.
- Show your own photos of the machines on reviews.
- Keep the affiliate disclosure visible on the page, not only on About.

---

## P3 — Speed (Core Web Vitals) and cleanup

### 10. JavaScript is very heavy
From the production build:

| Chunk | Size | Gzip |
|---|---|---|
| `index` (main, loads on every page) | 1,112 kB | 319 kB |
| `Gallery` | 1,684 kB | 704 kB |
| `CncCalculator` | 541 kB | 82 kB |

- The main chunk carries all 4 tutorial batches (~670 kB of source) because `Header` search and
  `DetailModals` import them on every page. Fix: lazy-load the search index on first focus, and
  load a tutorial's data only on its own route.
- `galleryData.json` (1.2 MB) has **base64 JPEG covers embedded inside JSON**. Fix: move the
  covers to real files in `/public/images/gallery/` (WebP, ~30 kB each) and keep the JSON
  metadata-only.
- `LanguageContext.jsx` (74 kB) ships all three languages to everyone. Fix: split them per
  language.

The target is under 200 kB gzip of JS on first load. This mainly affects LCP and INP on mobile,
which Google uses for ranking.

### 11. Images
- Four images in `public/images` are **1.2–1.4 MB JPEGs** (`sainsmart_hero_*`,
  `sainsmart_extension_*`, `nano_blue_bits_*`, `ender3_v3_printer_*`). Convert them to WebP/AVIF at
  ~1600 px wide (about 150 kB each).
- Add `width` / `height` to every `<img>` (prevents layout shift), `loading="lazy"` below the
  fold, and `fetchpriority="high"` on the hero image. Only 5 of 15 `<img>` tags are lazy, and 12
  have no `alt`, or have one the scan couldn't see on the same line. Check them.
- Use descriptive file names: `sainsmart-genmitsu-4030s-cnc.webp`, not
  `sainsmart_hero_1786084432276.jpg`.

### 12. Smaller fixes
- Remove `<meta name="keywords">`. Google ignores it, and it shows competitors your targets.
- `robots.txt`: `Host:` is a Yandex-only directive; remove it. Disallow `/favourites` (a private,
  per-user page). Also add `noindex` to it.
- Duplicate routes: `/cnc-calculator` and `/sainsmart/cnc-calculator` render the same page.
  `/fiber-laser/*` serves the hub for any sub-path. Redirect (301) one to the other, or give them
  distinct content.
- Some titles are over 60 characters and get cut off (e.g. the homepage title is 79). Lead with
  the search term.
- `index.html` has an inline script that patches `window.fetch` and suppresses errors. It's an
  AI Studio leftover: check whether it's still needed, and remove it if not.
- README mentions "Gemini 3.6 Flash"; check that it's correct.

---

## Suggested order of work

1. **One host + 404s + missing images** (#1, #3, #4). Small changes with a big effect.
2. **Prerender every route + generated sitemap** (#2, #5, #8).
3. **Language URLs + hreflang** (#6). The biggest growth lever.
4. **Structured data + authors/dates** (#7, #9).
5. **Performance** (#10, #11), then cleanup (#12).

After each step that goes live: submit the sitemap in Google Search Console, use **URL Inspection
→ View crawled page** on a tutorial, a review and the gallery, and run PageSpeed Insights on
mobile.

## Outside the code (also matters for "booming")
- **Google Search Console and Bing Webmaster Tools.** Verify the www property, submit the
  sitemap, and watch "Pages → Why pages aren't indexed".
- **Keyword focus.** Build hub pages around high-intent searches: "lightburn settings [material]",
  "[machine] review", "[machine] vs [machine]", "fiber laser settings stainless steel". The
  materials database can produce one indexable page per material × laser type.
- **Links from other sites.** Use the Facebook community, YouTube channel, manufacturer
  partnerships (SainSmart, Gweike, EM-Smart) and maker forums.
