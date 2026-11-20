// Language-prefixed URLs: English lives at the root, Dutch under /nl, French under /fr.
// Example: /tutorials (en) · /nl/tutorials (nl) · /fr/tutorials (fr).
import { SITE_URL } from "./site.js";

export const LANGS = ["en", "nl", "fr"];
export const DEFAULT_LANG = "en";

// hreflang values: plain language codes, so one page serves NL + BE (Dutch) and FR + BE (French).
export const HREFLANG = { en: "en", nl: "nl", fr: "fr" };

/** Split "/nl/tutorials/x" into { lang: "nl", path: "/tutorials/x" }. */
export function splitLangPath(pathname = "/") {
  const m = pathname.match(/^\/(nl|fr)(?=\/|$)(.*)$/);
  if (!m) return { lang: DEFAULT_LANG, path: pathname || "/" };
  return { lang: m[1], path: m[2] || "/" };
}

/** Build the URL path of `path` in `lang`. */
export function localizePath(lang, path = "/") {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : "/";
  if (!lang || lang === DEFAULT_LANG) return clean;
  return clean === "/" ? `/${lang}` : `/${lang}${clean}`;
}

/** Router basename for a language ("" for English). */
export const basenameFor = (lang) => (lang && lang !== DEFAULT_LANG ? `/${lang}` : "");

/** Absolute URLs of a page in every language, plus x-default (English). */
export function alternates(path) {
  const list = LANGS.map((lang) => ({ hreflang: HREFLANG[lang], href: `${SITE_URL}${localizePath(lang, path)}` }));
  list.push({ hreflang: "x-default", href: `${SITE_URL}${localizePath(DEFAULT_LANG, path)}` });
  return list;
}
