// Build step (runs after `vite build`): writes a static HTML file for every page in
// every language, so Google gets the real title, text, links and structured data in
// the first response, before any JavaScript runs. Also writes 404.html and sitemap.xml.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { TUTORIALS } from './src/data/tutorials.js';
import { MATERIAL_SETTINGS } from './src/data/materialSettings.js';
import { REVIEWS } from './src/data/reviews.js';
import { VIDEOS, watchUrl } from './src/data/videos.js';
import { BRANDS_DIRECTORY } from './src/data/brandsData.js';
import { getTranslatedTutorialContent, getTranslatedReview } from './src/data/contentTranslator.js';
import { SEO_PAGES, NOT_FOUND_PAGE, SEO_WORDS } from './src/data/seoPages.js';
import { SITE_URL } from './src/lib/site.js';
import { LANGS, localizePath, alternates } from './src/lib/i18nRoutes.js';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('prerender.js: dist/index.html not found. Run vite build first.');
  process.exit(1);
}
const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf-8');

const GALLERY = JSON.parse(fs.readFileSync(path.resolve('src/data/galleryData.json'), 'utf-8'));

// ---------- helpers ----------
const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s = '', max = 158) => {
  const c = String(s).replace(/\s+/g, ' ').trim();
  return c.length > max ? `${c.slice(0, max - 1).trimEnd()}…` : c;
};
const ldScript = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const href = (lang, p) => localizePath(lang, p);
const abs = (lang, p) => `${SITE_URL}${localizePath(lang, p)}`;

// Date the content last changed, from git history (honest "dateModified").
function lastChanged(...files) {
  try {
    const d = execSync(`git log -1 --format=%cs -- ${files.map((f) => `"${f}"`).join(' ')}`, { encoding: 'utf-8' }).trim();
    return d || null;
  } catch {
    return null;
  }
}
const TUTORIALS_DATE = lastChanged('src/data/tutorials', 'src/data/tutorialTranslations.js', 'src/data/translationsData.json');
const REVIEWS_DATE = lastChanged('src/data/reviews.js', 'src/data/translationsData.json');

// ---------- interface words ----------
const L = {
  en: {
    nav: { '/': 'Home', '/fiber-laser': 'Fiber Laser', '/tutorials': 'Tutorials', '/materials': 'Material Settings', '/reviews': 'Machine Reviews', '/compare': 'Compare', '/gallery': 'Gallery', '/videos': 'Videos', '/brands': 'Brands', '/sainsmart': 'SainSmart', '/em-smart': 'EM-Smart', '/gweike': 'Gweike', '/sainsmart/cnc-calculator': 'CNC Calculator', '/about': 'About' },
    langName: 'English',
    settings: 'Laser settings', power: 'Power', speed: 'Speed', passes: 'Passes', interval: 'Line interval', frequency: 'Frequency', pulse: 'Pulse width',
    materialPrep: 'Material selection & preparation', designPrep: 'Design & software preparation', laserSetup: 'Laser machine setup',
    steps: 'Step-by-step instructions', step: 'Step', why: 'Why', lookFor: 'Look for', failure: 'Failure mode', safety: 'Safety & exhaust',
    specs: 'Key specifications', workArea: 'Work area', controller: 'Controller', price: 'Price', tests: 'Speed and power tests', pros: 'Pros', cons: 'Cons',
    table: ['Material', 'Laser', 'Speed', 'Power', 'Passes', 'Interval / frequency', 'Air assist', 'Notes'],
    images: 'images', reviewWord: 'review', overviewWord: 'specs & overview',
    notFound: 'Page not found', notFoundText: "This page doesn't exist or has moved. Use the links above to find tutorials, material settings and machine reviews.",
  },
  nl: {
    nav: { '/': 'Home', '/fiber-laser': 'Fiberlaser', '/tutorials': 'Handleidingen', '/materials': 'Materiaalinstellingen', '/reviews': 'Machine-reviews', '/compare': 'Vergelijken', '/gallery': 'Galerij', '/videos': "Video's", '/brands': 'Merken', '/sainsmart': 'SainSmart', '/em-smart': 'EM-Smart', '/gweike': 'Gweike', '/sainsmart/cnc-calculator': 'CNC-calculator', '/about': 'Over ons' },
    langName: 'Nederlands',
    settings: 'Laserinstellingen', power: 'Vermogen', speed: 'Snelheid', passes: 'Passes', interval: 'Lijnafstand', frequency: 'Frequentie', pulse: 'Pulsduur',
    materialPrep: 'Materiaalkeuze en voorbereiding', designPrep: 'Ontwerp en softwarevoorbereiding', laserSetup: 'Instellen van de lasermachine',
    steps: 'Stap-voor-stap instructies', step: 'Stap', why: 'Waarom', lookFor: 'Let op', failure: 'Mogelijke fout', safety: 'Veiligheid en afzuiging',
    specs: 'Belangrijkste specificaties', workArea: 'Werkgebied', controller: 'Controller', price: 'Prijs', tests: 'Snelheids- en vermogenstests', pros: 'Voordelen', cons: 'Nadelen',
    table: ['Materiaal', 'Laser', 'Snelheid', 'Vermogen', 'Passes', 'Lijnafstand / frequentie', 'Air assist', 'Opmerkingen'],
    images: 'afbeeldingen', reviewWord: 'review', overviewWord: 'specificaties en overzicht',
    notFound: 'Pagina niet gevonden', notFoundText: 'Deze pagina bestaat niet of is verplaatst. Gebruik de links hierboven voor handleidingen, materiaalinstellingen en machine-reviews.',
  },
  fr: {
    nav: { '/': 'Accueil', '/fiber-laser': 'Laser fibre', '/tutorials': 'Tutoriels', '/materials': 'Réglages matériaux', '/reviews': 'Avis machines', '/compare': 'Comparer', '/gallery': 'Galerie', '/videos': 'Vidéos', '/brands': 'Marques', '/sainsmart': 'SainSmart', '/em-smart': 'EM-Smart', '/gweike': 'Gweike', '/sainsmart/cnc-calculator': 'Calculateur CNC', '/about': 'À propos' },
    langName: 'Français',
    settings: 'Réglages laser', power: 'Puissance', speed: 'Vitesse', passes: 'Passes', interval: 'Interligne', frequency: 'Fréquence', pulse: "Durée d'impulsion",
    materialPrep: 'Choix et préparation du matériau', designPrep: 'Préparation du fichier et du logiciel', laserSetup: 'Réglage de la machine laser',
    steps: 'Instructions pas à pas', step: 'Étape', why: 'Pourquoi', lookFor: 'À surveiller', failure: 'Erreur possible', safety: 'Sécurité et extraction',
    specs: 'Caractéristiques principales', workArea: 'Zone de travail', controller: 'Contrôleur', price: 'Prix', tests: 'Tests de vitesse et puissance', pros: 'Points forts', cons: 'Points faibles',
    table: ['Matériau', 'Laser', 'Vitesse', 'Puissance', 'Passes', 'Interligne / fréquence', 'Air assist', 'Remarques'],
    images: 'images', reviewWord: 'avis', overviewWord: 'caractéristiques et présentation',
    notFound: 'Page introuvable', notFoundText: "Cette page n'existe pas ou a été déplacée. Utilisez les liens ci-dessus pour trouver tutoriels, réglages et avis machines.",
  },
};

// Site-wide navigation + language switcher, on every page.
function siteNav(lang, pagePath) {
  const links = Object.entries(L[lang].nav).map(([p, label]) => `<a href="${href(lang, p)}">${esc(label)}</a>`).join(' | ');
  const langs = LANGS.map((l) => `<a href="${href(l, pagePath)}" hreflang="${l}" lang="${l}">${L[l].langName}</a>`).join(' | ');
  return `<nav aria-label="Laserhuis">${links}</nav><nav aria-label="Language">${langs}</nav>`;
}

function breadcrumbs(lang, items) {
  const html = `<nav aria-label="Breadcrumb">${items.map((it, i) => i < items.length - 1 ? `<a href="${href(lang, it.path)}">${esc(it.name)}</a>` : `<span>${esc(it.name)}</span>`).join(' › ')}</nav>`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(lang, it.path) })),
  };
  return { html, ld };
}

const ORG_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Laserhuis',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/logo.png`,
      sameAs: ['https://www.youtube.com/@laserhuis', 'https://facebook.com/laserhuis', 'https://dithering.laserhuis.com'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Laserhuis',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: LANGS,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/tutorials?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

// ---------- extra body content for fixed pages ----------
function extraContent(p, lang) {
  const t = L[lang];
  if (p === '/' || p === '/tutorials') {
    const list = (p === '/' ? TUTORIALS.slice(0, 12) : TUTORIALS).map((raw) => {
      const tu = getTranslatedTutorialContent(raw, lang) || raw;
      return `<li><a href="${href(lang, `/tutorials/${encodeURIComponent(raw.id)}`)}">${esc(tu.title)}</a> — ${esc(clip(tu.summary, 200))}</li>`;
    }).join('');
    const reviews = p === '/' ? `<ul>${REVIEWS.map((r) => `<li><a href="${href(lang, `/reviews/${r.slug || r.id}`)}">${esc(r.name)}</a></li>`).join('')}</ul>` : '';
    return `<ul>${list}</ul>${reviews}`;
  }
  if (p === '/reviews' || p === '/compare') {
    return `<ul>${REVIEWS.map((raw) => {
      const r = getTranslatedReview(raw, lang) || raw;
      const label = r.reviewType === 'HANDS_ON_REVIEW' ? t.reviewWord : t.overviewWord;
      return `<li><a href="${href(lang, `/reviews/${r.slug || r.id}`)}">${esc(r.name)} ${esc(label)}</a> — ${esc(r.category || '')}, ${esc(r.wattage || '')}${r.workArea ? `, ${esc(r.workArea)}` : ''}${r.priceRange ? `, ${esc(r.priceRange)}` : ''}</li>`;
    }).join('')}</ul>`;
  }
  if (p === '/materials') {
    const head = t.table.map((h) => `<th>${esc(h)}</th>`).join('');
    const rows = MATERIAL_SETTINGS.map((m) => `<tr><td>${esc(m.material)}</td><td>${esc(m.machineClass)}${m.baseWatt ? ` (${m.baseWatt}W)` : ''}</td><td>${esc(m.speed)}</td><td>${esc(m.power)}</td><td>${esc(m.passes)}</td><td>${esc(m.frequencyOrInterval)}</td><td>${esc(m.airAssist)}</td><td>${esc(m.notes)}</td></tr>`).join('');
    return `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  if (p === '/videos') {
    return `<ul>${VIDEOS.map((v) => `<li><a href="${watchUrl(v.id)}">${esc(v.title || 'Laserhuis video')}</a>${v.description ? ` — ${esc(v.description)}` : ''}</li>`).join('')}</ul>`;
  }
  if (p === '/gallery') {
    return `<ul>${GALLERY.map((a) => `<li><strong>${esc(a.name)}</strong> (${a.imageCount} ${t.images}, ${esc(a.recommendedLaser || '')}) — ${esc(a.description || '')}</li>`).join('')}</ul>`;
  }
  if (p === '/brands') {
    return `<ul>${BRANDS_DIRECTORY.map((b) => `<li><strong>${esc(b.name)}</strong> — ${esc((b.primaryTechnologies || []).join(', '))}${b.representativeMachines ? `: ${esc(b.representativeMachines)}` : ''}${(b.laserhuisReviews || []).map((r) => ` · <a href="${href(lang, r.url)}">${esc(r.title)}</a>`).join('')}</li>`).join('')}</ul>`;
  }
  return '';
}

// ---------- page lists ----------
const pages = []; // { lang, path, title, description, body, ld: [], noindex }

for (const lang of LANGS) {
  const words = SEO_WORDS[lang];
  const t = L[lang];

  // Fixed pages
  for (const [p, entry] of Object.entries(SEO_PAGES)) {
    const s = entry[lang] || entry.en;
    const ld = p === '/' ? [ORG_LD] : [];
    let crumbHtml = '';
    if (p !== '/') {
      const items = [{ name: words.home, path: '/' }];
      if (p.startsWith('/reviews/')) items.push({ name: words.reviews, path: '/reviews' });
      if (p === '/sainsmart/cnc-calculator') items.push({ name: 'SainSmart', path: '/sainsmart' });
      items.push({ name: s.h1, path: p });
      const bc = breadcrumbs(lang, items);
      crumbHtml = bc.html;
      ld.push(bc.ld);
    }
    if (p === '/tutorials') {
      ld.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: TUTORIALS.map((raw, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(lang, `/tutorials/${raw.id}`) })),
      });
    }
    pages.push({
      lang, path: p, title: s.title, description: s.description, noindex: !!entry.noindex, ld,
      body: `<header>${crumbHtml}<h1>${esc(s.h1)}</h1></header><main>${s.intro ? `<p>${esc(s.intro)}</p>` : ''}${extraContent(p, lang)}</main>`,
    });
  }

  // Tutorial pages
  for (const raw of TUTORIALS) {
    const tu = getTranslatedTutorialContent(raw, lang) || raw;
    const p = `/tutorials/${raw.id}`;
    const bc = breadcrumbs(lang, [{ name: words.home, path: '/' }, { name: words.tutorials, path: '/tutorials' }, { name: tu.title, path: p }]);

    const steps = (tu.steps || []).map((s, i) => {
      const title = typeof s === 'string' ? `${t.step} ${i + 1}` : s.title;
      const detail = typeof s === 'string' ? s : (s.detail || '');
      return `<section><h3>${t.step} ${i + 1}: ${esc(title)}</h3>${s.action ? `<p>${esc(s.action)}</p>` : ''}${s.why ? `<p><strong>${t.why}:</strong> ${esc(s.why)}</p>` : ''}${detail ? `<p>${esc(detail)}</p>` : ''}${s.lookFor ? `<p><strong>${t.lookFor}:</strong> ${esc(s.lookFor)}</p>` : ''}${s.possibleFailure ? `<p><strong>${t.failure}:</strong> ${esc(s.possibleFailure)}</p>` : ''}</section>`;
    }).join('');

    let params = '';
    const ep = tu.exactParameters || raw.exactParameters;
    if (ep?.parameterProfiles) {
      params = Object.entries(ep.parameterProfiles).filter(([, v]) => v).map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${t.power} ${esc(v.power)} · ${t.speed} ${esc(v.speed)} · ${t.frequency} ${esc(v.frequency)}${v.pulseWidth ? ` · ${t.pulse} ${esc(v.pulseWidth)}` : ''}</p>`).join('');
    } else if (ep) {
      params = `<p>${t.power}: ${esc(ep.power || '—')} · ${t.speed}: ${esc(ep.speed || '—')} · ${t.passes}: ${esc(ep.passes || '1')}${ep.lineInterval ? ` · ${t.interval}: ${esc(ep.lineInterval)}` : ''}</p>`;
    }

    const related = TUTORIALS.filter((o) => o.id !== raw.id && o.laserType === raw.laserType).slice(0, 6)
      .map((o) => { const ot = getTranslatedTutorialContent(o, lang) || o; return `<li><a href="${href(lang, `/tutorials/${o.id}`)}">${esc(ot.title)}</a></li>`; }).join('');

    const howTo = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: tu.title,
      description: tu.summary,
      inLanguage: lang,
      ...(raw.image ? { image: raw.image.startsWith('http') ? raw.image : `${SITE_URL}${raw.image}` } : {}),
      ...(TUTORIALS_DATE ? { dateModified: TUTORIALS_DATE } : {}),
      author: { '@id': `${SITE_URL}/#organization` },
      supply: (tu.materials || []).map((m) => ({ '@type': 'HowToSupply', name: m })),
      tool: (tu.tools || []).map((x) => ({ '@type': 'HowToTool', name: x })),
      step: (tu.steps || []).map((s, i) => ({
        '@type': 'HowToStep', position: i + 1,
        name: typeof s === 'string' ? `${t.step} ${i + 1}` : s.title,
        text: typeof s === 'string' ? s : (s.detail || s.action || s.title),
      })),
    };

    pages.push({
      lang, path: p, title: `${tu.title} | ${words.tutorial}`, description: clip(tu.summary || tu.title), ld: [howTo, bc.ld],
      body: `<header>${bc.html}<h1>${esc(tu.title)}</h1>${TUTORIALS_DATE ? `<p>${words.updated}: <time datetime="${TUTORIALS_DATE}">${TUTORIALS_DATE}</time></p>` : ''}</header>
<main><p>${esc(tu.summary || '')}</p>
${params ? `<section><h2>${t.settings}</h2>${params}</section>` : ''}
${tu.materialSelection ? `<section><h2>${t.materialPrep}</h2><p>${esc(tu.materialSelection)}</p></section>` : ''}
${tu.designPrep ? `<section><h2>${t.designPrep}</h2><p>${esc(tu.designPrep)}</p></section>` : ''}
${tu.laserSetup ? `<section><h2>${t.laserSetup}</h2><p>${esc(tu.laserSetup)}</p></section>` : ''}
<section><h2>${t.steps}</h2>${steps}</section>
${tu.safety ? `<section><h2>${t.safety}</h2><p>${esc(tu.safety)}</p></section>` : ''}
${related ? `<section><h2>${words.related}</h2><ul>${related}</ul></section>` : ''}
</main>`,
    });
  }

  // Review pages (/reviews/kintix is a fixed page above)
  for (const raw of REVIEWS.filter((r) => r.slug && r.slug !== 'kintix')) {
    const r = getTranslatedReview(raw, lang) || raw;
    const p = `/reviews/${raw.slug}`;
    const handsOn = raw.reviewType === 'HANDS_ON_REVIEW';
    const title = handsOn ? `${r.name} ${words.review} | Laserhuis` : `${r.name}: ${words.overview} | Laserhuis`;
    const bc = breadcrumbs(lang, [{ name: words.home, path: '/' }, { name: words.reviews, path: '/reviews' }, { name: r.name, path: p }]);
    const li = (items = []) => items.map((i) => `<li>${esc(i)}</li>`).join('');
    const kv = (o = {}) => Object.entries(o).map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('');

    // Product markup for every machine; a Review with rating only for our own hands-on tests.
    const product = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: r.name,
      brand: { '@type': 'Brand', name: r.brand },
      category: r.category,
      description: r.summary,
      ...(handsOn && r.rating ? {
        review: {
          '@type': 'Review',
          reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
          author: { '@id': `${SITE_URL}/#organization`, '@type': 'Organization', name: 'Laserhuis' },
          ...(REVIEWS_DATE ? { dateModified: REVIEWS_DATE } : {}),
        },
      } : {}),
    };

    pages.push({
      lang, path: p, title, description: clip(r.summary || r.name), ld: [product, bc.ld],
      body: `<header>${bc.html}<h1>${esc(r.name)}${handsOn ? ` ${esc(t.reviewWord)}` : `: ${esc(t.overviewWord)}`}</h1>${REVIEWS_DATE ? `<p>${words.updated}: <time datetime="${REVIEWS_DATE}">${REVIEWS_DATE}</time></p>` : ''}</header>
<main><p>${esc(r.summary || '')}</p>
<section><h2>${t.specs}</h2><ul>${r.wattage ? `<li><strong>${t.power}:</strong> ${esc(r.wattage)}</li>` : ''}${r.workArea ? `<li><strong>${t.workArea}:</strong> ${esc(r.workArea)}</li>` : ''}${r.controllerType ? `<li><strong>${t.controller}:</strong> ${esc(r.controllerType)}</li>` : ''}${r.priceRange ? `<li><strong>${t.price}:</strong> ${esc(r.priceRange)}</li>` : ''}${kv(r.hardwareSpecs)}</ul></section>
${r.benchmarks ? `<section><h2>${t.tests}</h2><ul>${kv(r.benchmarks)}</ul></section>` : ''}
${r.pros?.length ? `<section><h2>${t.pros}</h2><ul>${li(r.pros)}</ul></section>` : ''}
${r.cons?.length ? `<section><h2>${t.cons}</h2><ul>${li(r.cons)}</ul></section>` : ''}
</main>`,
    });
  }
}

// ---------- render ----------
const OG_LOCALE = { en: 'en_GB', nl: 'nl_NL', fr: 'fr_FR' };

const setMeta = (html, pattern, replacement) => {
  if (!pattern.test(html)) {
    console.warn(`prerender.js: pattern not found in template: ${pattern}`);
    return html;
  }
  return html.replace(pattern, replacement);
};

function render(page) {
  const { lang, path: p, noindex } = page;
  const url = abs(lang, p);
  const t = esc(page.title);
  const d = esc(page.description);
  const hreflang = noindex ? '' : alternates(p).map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`).join('\n    ');

  let html = templateHtml;
  html = setMeta(html, /<html lang="[^"]*">/, `<html lang="${lang}">`);
  html = setMeta(html, /<title>.*?<\/title>/, `<title>${t}</title>`);
  html = setMeta(html, /<meta name="description" content=".*?" \/>/, `<meta name="description" content="${d}" />`);
  html = setMeta(html, /<meta name="robots" content=".*?" \/>/, `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}" />`);
  html = setMeta(html, /<link rel="canonical" href=".*?" \/>/, noindex ? '' : `<link rel="canonical" href="${url}" />\n    ${hreflang}\n    <meta property="og:locale" content="${OG_LOCALE[lang]}" />`);
  html = setMeta(html, /<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${t}" />`);
  html = setMeta(html, /<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${d}" />`);
  html = setMeta(html, /<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${url}" />`);
  html = setMeta(html, /<meta name="twitter:url" content=".*?" \/>/, `<meta name="twitter:url" content="${url}" />`);
  html = setMeta(html, /<meta name="twitter:title" content=".*?" \/>/, `<meta name="twitter:title" content="${t}" />`);
  html = setMeta(html, /<meta name="twitter:description" content=".*?" \/>/, `<meta name="twitter:description" content="${d}" />`);
  if (page.ld?.length) html = html.replace('</head>', `${page.ld.map(ldScript).join('\n')}\n</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${siteNav(lang, p)}${page.body}</div>`);
  return html;
}

function write(urlPath, html) {
  if (urlPath === '/') {
    fs.writeFileSync(TEMPLATE_PATH, html, 'utf-8');
    return;
  }
  const dir = path.join(DIST_DIR, urlPath.slice(1));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
}

for (const page of pages) write(localizePath(page.lang, page.path), render(page));

// 404: Vercel serves dist/404.html with status 404 for any URL with no file and no rewrite.
fs.writeFileSync(path.join(DIST_DIR, '404.html'), render({
  lang: 'en', path: '/404', noindex: true,
  title: NOT_FOUND_PAGE.en.title, description: NOT_FOUND_PAGE.en.description,
  body: `<header><h1>${L.en.notFound}</h1></header><main><p>${L.en.notFoundText}</p></main>`,
}), 'utf-8');

// Sitemap with every language version and its hreflang alternates.
const today = new Date().toISOString().slice(0, 10);
const indexable = pages.filter((p) => !p.noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${indexable.map((p) => {
  const lastmod = p.path.startsWith('/tutorials/') ? (TUTORIALS_DATE || today) : p.path.startsWith('/reviews/') ? (REVIEWS_DATE || today) : today;
  return `  <url>
    <loc>${abs(p.lang, p.path)}</loc>
    <lastmod>${lastmod}</lastmod>
${alternates(p.path).map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`).join('\n')}
  </url>`;
}).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf-8');

console.log(`prerender.js: ${pages.length} pages (${LANGS.length} languages) + 404.html; sitemap.xml with ${indexable.length} URLs.`);
