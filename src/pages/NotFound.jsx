import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

// Shown for any unknown URL. PageSEO marks it noindex, and the static
// dist/404.html (written by prerender.js) makes Vercel answer with a real 404.
export default function NotFound() {
  const { t } = useLanguage();
  const links = [
    { to: "/tutorials", label: t("nav.tutorials", "Tutorials") },
    { to: "/materials", label: t("nav.materials", "Materials") },
    { to: "/reviews", label: t("nav.reviews", "Reviews") },
    { to: "/fiber-laser", label: t("nav.fiber", "Fiber Laser") },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-24 text-center">
      <SearchX className="w-12 h-12 mx-auto text-cyan-400 mb-6" />
      <p className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400 mb-3">404</p>
      <h1 className="font-heading font-black text-4xl sm:text-5xl text-white tracking-tighter">
        {t("notfound.title", "Page not found")}
      </h1>
      <p className="mt-4 text-slate-300">
        {t("notfound.subtitle", "This page doesn't exist or has moved. Try one of these instead:")}
      </p>
      <nav className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400">
          {t("notfound.home", "Home")}
        </Link>
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="px-4 py-2 rounded-lg border border-slate-700 text-slate-200 hover:border-cyan-400">
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
