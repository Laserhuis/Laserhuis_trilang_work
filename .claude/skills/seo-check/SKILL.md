---
name: seo-check
description: Check Laserhuis SEO before or after a change — what Googlebot gets on the live or built site (titles, canonicals, status codes, prerendered content, sitemap, hreflang, JSON-LD, bundle size). Use when the user asks for an SEO check, after changing routes, PageSEO.jsx, prerender.js, sitemap.xml or vercel.json, or before a deploy.
---

# Laserhuis SEO check

The site is a React SPA (Vite) on Vercel. Google's first-wave crawl sees only the HTML
that `prerender.js` writes into `dist/`, so SEO lives in three places that must agree:
`index.html`, `src/components/PageSEO.jsx` (client side) and `prerender.js` (build time).
The full audit and priorities are in `docs/SEO-AUDIT.md`.

## 1. Live site, as Googlebot

```bash
B="https://www.laserhuis.com"; UA="Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
for u in / /tutorials /materials /reviews /gallery /videos /compare /reviews/xtool-d1-pro-20w /does-not-exist /og-image.jpg /logo.png /sitemap.xml /robots.txt; do
  printf "%-32s " "$u"; curl -s -o /tmp/p.html -w "%{http_code} %{content_type} " -A "$UA" "$B$u"
  grep -o '<title>[^<]*\|rel="canonical" href="[^"]*"' /tmp/p.html | tr '\n' ' ' | cut -c1-140; echo
done
curl -s -o /dev/null -w "bare domain -> %{http_code} %{redirect_url}\n" https://laserhuis.com/
```

Pass when:
- Each page has its **own** title, and a canonical equal to its own final URL (same host the bare domain redirects to).
- `/does-not-exist` returns **404**.
- Images return `image/*`, not `text/html`.

## 2. Built output

```bash
npm run build 2>&1 | grep -E "kB|prerender"
find dist -name index.html | wc -l
grep -o "<loc>[^<]*" public/sitemap.xml | wc -l
```

Pass when:
- Every route in `src/App.jsx` and every tutorial/review slug has a `dist/<path>/index.html`.
- The sitemap count matches.
- The main `index-*.js` chunk is under ~200 kB gzip.

Spot-check one prerendered tutorial and one review. Each needs:
- a unique `<h1>` and the body text
- internal links (nav, breadcrumbs, related items)
- valid JSON-LD: paste it into https://validator.schema.org

## 3. Languages (once language URLs exist)

Each `/nl/...` and `/fr/...` page needs:
- `<html lang>` matching its language
- a translated title and description
- reciprocal `<link rel="alternate" hreflang>` tags for en/nl/fr plus `x-default`

## Reporting

List failures first, each with the URL, what was expected and what came back. Don't publish or
deploy anything as part of a check.
