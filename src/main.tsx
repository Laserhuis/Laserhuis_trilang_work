import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './index.css';
import {splitLangPath, localizePath, LANGS} from './lib/i18nRoutes';

// The language comes from the URL: / (English), /nl/... (Dutch), /fr/... (French).
const {lang, path} = splitLangPath(window.location.pathname);

// First visit to an English URL by someone whose saved choice (or, with no saved
// choice, browser language) is Dutch or French: send them to their language once.
// Crawlers have no saved choice and an English browser, so they always stay put.
function preferredLang(): string | null {
  try {
    const saved = localStorage.getItem('laserhuis_lang');
    if (saved && LANGS.includes(saved)) return saved;
    if (sessionStorage.getItem('laserhuis_lang_redirected')) return null;
    const nav = (navigator.language || '').slice(0, 2).toLowerCase();
    return LANGS.includes(nav) ? nav : null;
  } catch {
    return null;
  }
}

const preferred = lang === 'en' ? preferredLang() : null;
if (preferred && preferred !== 'en') {
  try { sessionStorage.setItem('laserhuis_lang_redirected', '1'); } catch { /* ignore */ }
  window.location.replace(localizePath(preferred, path) + window.location.search + window.location.hash);
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App lang={lang} />
    </StrictMode>,
  );
}
