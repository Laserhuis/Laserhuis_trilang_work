import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { SITE_URL } from "../lib/site";
import { localizePath, alternates } from "../lib/i18nRoutes";
import { pageSeo, NOT_FOUND_PAGE, SEO_WORDS } from "../data/seoPages";

// Keeps <head> in step with the page while people (and Google's renderer) browse.
// The first HTML Google downloads comes from prerender.js, which uses the same data.

function clip(text = "", max = 158) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

const notFound = (lang) => ({ ...(NOT_FOUND_PAGE[lang] || NOT_FOUND_PAGE.en), noindex: true });

/**
 * SEO data for a path inside a language. Tutorial and review data is loaded on
 * demand so the big data files stay out of the main JavaScript bundle.
 */
export async function resolveSeo(pathname, lang = "en") {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  const fixed = pageSeo(path, lang);
  if (fixed) return { ...fixed, canonicalPath: path };

  const words = SEO_WORDS[lang] || SEO_WORDS.en;

  const tutorialMatch = path.match(/^\/tutorials\/([^/]+)$/);
  if (tutorialMatch) {
    const [{ getTutorial }, { getTranslatedTutorialContent }] = await Promise.all([
      import("../data/tutorials"),
      import("../data/contentTranslator"),
    ]);
    const raw = getTutorial(decodeURIComponent(tutorialMatch[1]));
    if (!raw) return notFound(lang);
    const t = getTranslatedTutorialContent(raw, lang) || raw;
    return { title: `${t.title} | ${words.tutorial}`, description: clip(t.summary || t.title), canonicalPath: path };
  }

  const reviewMatch = path.match(/^\/reviews\/([^/]+)$/);
  if (reviewMatch) {
    const [{ getReview }, { getTranslatedReview }] = await Promise.all([
      import("../data/reviews"),
      import("../data/contentTranslator"),
    ]);
    const raw = getReview(decodeURIComponent(reviewMatch[1]));
    if (!raw) return notFound(lang);
    const r = getTranslatedReview(raw, lang) || raw;
    const handsOn = r.reviewType === "HANDS_ON_REVIEW";
    return {
      title: handsOn ? `${r.name} ${words.review} | Laserhuis` : `${r.name}: ${words.overview} | Laserhuis`,
      description: clip(r.summary || r.name),
      canonicalPath: path,
    };
  }

  return notFound(lang);
}

const setMeta = (selector, attr, key, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
};

const setLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]:not([hreflang])`);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

export function PageSEO() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const lang = language || "en";

  useEffect(() => {
    let cancelled = false;
    document.documentElement.lang = lang;

    resolveSeo(pathname, lang).then((seo) => {
      if (cancelled) return;
      const url = seo.noindex ? null : `${SITE_URL}${localizePath(lang, seo.canonicalPath)}`;

      document.title = seo.title;
      setMeta('meta[name="description"]', "name", "description", seo.description);
      setMeta('meta[name="robots"]', "name", "robots", seo.noindex ? "noindex, follow" : "index, follow");
      setMeta('meta[property="og:title"]', "property", "og:title", seo.title);
      setMeta('meta[property="og:description"]', "property", "og:description", seo.description);
      setMeta('meta[property="og:locale"]', "property", "og:locale", { en: "en_GB", nl: "nl_NL", fr: "fr_FR" }[lang]);
      setMeta('meta[name="twitter:title"]', "name", "twitter:title", seo.title);
      setMeta('meta[name="twitter:description"]', "name", "twitter:description", seo.description);
      if (url) {
        setMeta('meta[property="og:url"]', "property", "og:url", url);
        setMeta('meta[name="twitter:url"]', "name", "twitter:url", url);
      }
      setLink("canonical", url);

      // hreflang: the same page in every language, so Google shows the right one per country.
      document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
      if (!seo.noindex) {
        for (const alt of alternates(seo.canonicalPath)) {
          const link = document.createElement("link");
          link.rel = "alternate";
          link.hreflang = alt.hreflang;
          link.href = alt.href;
          document.head.appendChild(link);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, lang]);

  return null;
}
