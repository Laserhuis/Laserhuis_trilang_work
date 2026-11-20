import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Package,
  Send,
  Loader2,
  Check,
  Building2,
  ExternalLink,
  Cpu,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Search,
  CheckCircle2,
  HelpCircle,
  FileText
} from "lucide-react";
import { BRANDS_DIRECTORY } from "@/data/brandsData";
import { getTranslatedBrand } from "@/data/brandTranslations";
import { submitBrandInquiry } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

const MACHINE_TYPES = [
  { label: "Laser Engravers", note: "Diode & desktop" },
  { label: "Fiber & Galvo", note: "Metal marking" },
  { label: "CO2 Lasers", note: "Cutting & photo" },
  { label: "3D Printers", note: "FDM & resin" },
  { label: "CNC Machines", note: "Routers & mills" }
];

export default function Brands() {
  const { t, language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState({ name: "", company: "", email: "", machineType: "Laser Engravers", message: "" });
  const [loading, setLoading] = useState(false);

  const categoryFilters = [
    { key: "ALL", label: t("brands.cat_all", "All Manufacturers") },
    { key: "FIBER", label: t("brands.cat_fiber", "Fiber & MOPA") },
    { key: "CO2", label: t("brands.cat_co2", "CO2 Lasers") },
    { key: "DIODE", label: t("brands.cat_diode", "Diode / Hybrid") },
    { key: "INDUSTRIAL", label: t("brands.cat_industrial", "Industrial") },
    { key: "DESKTOP", label: t("brands.cat_desktop", "Desktop / Small Shop") }
  ];

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const filteredBrands = useMemo(() => {
    return BRANDS_DIRECTORY.map((brand) => getTranslatedBrand(brand, language)).filter((brand) => {
      // Category filter logic
      let matchesCat = true;
      if (activeCategory === "FIBER") {
        matchesCat = brand.primaryTechnologies.some((t) => t.toLowerCase().includes("fiber") || t.toLowerCase().includes("mopa") || t.toLowerCase().includes("galvo"));
      } else if (activeCategory === "CO2") {
        matchesCat = brand.primaryTechnologies.some((t) => t.includes("CO2"));
      } else if (activeCategory === "DIODE") {
        matchesCat = brand.primaryTechnologies.some((t) => t.toLowerCase().includes("diode") || t.toLowerCase().includes("hybrid") || t.toLowerCase().includes("hybride"));
      } else if (activeCategory === "INDUSTRIAL") {
        matchesCat = brand.targetUserSegment.toLowerCase().includes("industrial") || brand.targetUserSegment.toLowerCase().includes("commercial") || brand.targetUserSegment.toLowerCase().includes("production") || brand.targetUserSegment.toLowerCase().includes("industrieel");
      } else if (activeCategory === "DESKTOP") {
        matchesCat = brand.targetUserSegment.toLowerCase().includes("hobby") || brand.targetUserSegment.toLowerCase().includes("desktop") || brand.targetUserSegment.toLowerCase().includes("small") || brand.targetUserSegment.toLowerCase().includes("kleine");
      }

      // Search query filter
      let matchesSearch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        matchesSearch =
          brand.name.toLowerCase().includes(q) ||
          brand.description.toLowerCase().includes(q) ||
          brand.representativeMachines.toLowerCase().includes(q) ||
          brand.primaryTechnologies.some((t) => t.toLowerCase().includes(q));
      }

      return matchesCat && matchesSearch;
    });
  }, [activeCategory, searchQuery, language]);

  const getReviewStatusText = (status) => {
    if (status === "HANDS_ON_REVIEWED") {
      if (language === "nl") return "Getest in Lab";
      if (language === "fr") return "Testé en Lab";
      return "HANDS_ON_REVIEWED";
    }
    if (status === "SPEC_OVERVIEW") {
      if (language === "nl") return "Specificatie Overzicht";
      if (language === "fr") return "Fiche Technique";
      return "SPEC_OVERVIEW";
    }
    return status;
  };

  const getSegmentText = (seg) => {
    if (language === "nl") {
      return seg
        .replace("Hobby & Desktop Makers", "Hobby & Desktop Makers")
        .replace("Hobby Makers & Small Shops", "Hobby & Kleine Werkplaatsen")
        .replace("Craft & Small Business", "Ambacht & Kleine Bedrijven")
        .replace("Desktop & Entry Production", "Desktop & Instapproductie")
        .replace("Desktop Craft & Hobbyists", "Desktop Ambacht & Hobbyisten")
        .replace("Industrial & Commercial", "Industrieel & Commercieel")
        .replace("Desktop & Hobby Makers", "Desktop & Hobby Makers");
    }
    if (language === "fr") {
      return seg
        .replace("Hobby & Desktop Makers", "Créateurs & Ateliers Bureau")
        .replace("Hobby Makers & Small Shops", "Créateurs & Petits Ateliers")
        .replace("Craft & Small Business", "Artisanat & TPE")
        .replace("Desktop & Entry Production", "Bureau & Production Initiale")
        .replace("Desktop Craft & Hobbyists", "Artisanat & Amateurs")
        .replace("Industrial & Commercial", "Industriel & Commercial")
        .replace("Desktop & Hobby Makers", "Bureau & Amateurs");
    }
    return seg;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.company || !form.email) {
      toast.error(t("brands.toast_fill", "Please fill in your name, company and email."));
      return;
    }
    setLoading(true);
    try {
      const res = await submitBrandInquiry(form);
      toast.success(res.message || t("brands.toast_success", "Thanks! We'll be in touch."));
      setForm({ name: "", company: "", email: "", machineType: "Laser Engravers", message: "" });
    } catch {
      toast.error(t("brands.toast_error", "Something went wrong. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12">
      {/* Schema.org Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": t("brands.title", "Laser Engraving Manufacturers & Brands"),
          "description": t("brands.intro_p1", "Comprehensive reference directory of diode, CO2, Fiber, and MOPA laser engraving machine manufacturers."),
          "url": "https://www.laserhuis.com/brands",
          "mainEntity": {
            "@type": "ItemList",
            "numberOfItems": BRANDS_DIRECTORY.length,
            "itemListElement": BRANDS_DIRECTORY.map((b, idx) => ({
              "@type": "ListItem",
              "position": idx + 1,
              "item": {
                "@type": "Brand",
                "name": b.name,
                "url": b.website
              }
            }))
          }
        })
      }} />

      {/* Header & Introduction */}
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs font-mono mb-4">
          <Building2 className="w-3.5 h-3.5" /> {t("brands.eyebrow", "Technical Directory & Manufacturer Index")}
        </div>
        <h1 className="font-heading font-black text-4xl sm:text-5xl text-white tracking-tighter">
          {t("brands.title", "Laser Engraving Manufacturers & Brands")}
        </h1>
        <p className="mt-4 text-slate-300 text-base leading-relaxed max-w-3xl">
          {t("brands.intro_p1", "Welcome to the Laserhuis directory of premier laser engraving manufacturers and laser engraver brands. Whether you are evaluating diode laser manufacturers for small craft workshops, CO2 laser manufacturers for acrylic cutting, or industrial Fiber laser manufacturers and MOPA laser manufacturers for permanent metal marking, this directory compiles verified machine profiles, technical specifications, and independent review links.")}
        </p>
        <p className="mt-3 text-slate-400 text-sm leading-relaxed max-w-3xl">
          {t("brands.intro_p2", "Laserhuis clearly distinguishes between physical Hands-On Reviews conducted in our lab and Manufacturer Specification Overviews compiled from verified technical documentation.")}
        </p>
      </div>

      {/* Internal Navigation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10 text-xs font-mono">
        <Link to="/fiber-laser" className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
          <span>{t("brands.nav_fiber", "Fiber & MOPA Hub")}</span> <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link to="/reviews" className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
          <span>{t("brands.nav_reviews", "Machine Reviews")}</span> <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link to="/materials" className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
          <span>{t("brands.nav_materials", "Material Settings")}</span> <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link to="/compare" className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
          <span>{t("brands.nav_compare", "Compare Specs")}</span> <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Directory Filters & Search */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {categoryFilters.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  activeCategory === cat.key
                    ? "bg-cyan-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t("brands.search_placeholder", "Search manufacturers…")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Brand Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16" data-testid="brands-directory-grid">
        {filteredBrands.map((brand) => (
          <div
            key={brand.id}
            data-testid={`brand-card-${brand.slug}`}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between ph-card-hover"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-heading font-bold text-xl text-white tracking-tight">
                    {brand.name}
                  </h2>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {brand.headquarters}
                  </p>
                </div>
                <a
                  href={brand.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors shrink-0"
                  title={`Visit official ${brand.name} website`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Technologies */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {brand.primaryTechnologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-950/80 text-cyan-300 border border-cyan-800/60"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {brand.description}
              </p>

              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 mb-4 space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="font-mono text-[10px] uppercase">{t("brands.label_segment", "Segment")}</span>
                  <span className="text-slate-200 font-medium truncate">{getSegmentText(brand.targetUserSegment)}</span>
                </div>
                <div className="flex justify-between items-start text-slate-400 pt-1 border-t border-slate-800/60">
                  <span className="font-mono text-[10px] uppercase shrink-0">{t("brands.label_machines", "Machines")}</span>
                  <span className="text-cyan-300 font-mono text-[11px] text-right truncate ml-2">{brand.representativeMachines}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 text-[10px] uppercase">{t("brands.label_coverage", "Laserhuis Coverage")}</span>
                <span className="text-amber-400 text-[11px] font-semibold">{brand.reviewStatus}</span>
              </div>

              {/* Laserhuis Content Links */}
              <div className="space-y-1.5 pt-1">
                {brand.brandHubUrl && (
                  <Link
                    to={brand.brandHubUrl}
                    className="flex items-center justify-between p-2 rounded-lg bg-cyan-950/30 border border-cyan-900/50 hover:bg-cyan-900/40 text-xs text-cyan-300 transition-colors font-mono"
                  >
                    <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-cyan-400" /> {t("brands.dedicated_hub", "Dedicated Hub")} ({brand.name})</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}

                {brand.toolUrl && (
                  <Link
                    to={brand.toolUrl}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition-colors font-mono"
                  >
                    <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> {t("brands.tool_speeds", "Feeds & Speeds Tool")}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}

                {brand.laserhuisReviews.map((rev) => (
                  <Link
                    key={rev.url}
                    to={rev.url}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-200 hover:text-cyan-300 transition-colors font-mono"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <FileText className={`w-3.5 h-3.5 shrink-0 ${rev.type === "HANDS_ON_REVIEW" ? "text-emerald-400" : "text-amber-400"}`} />
                      <span className="truncate">{rev.title}</span>
                    </span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Introductory Buyer Guidance */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 mb-16">
        <div className="max-w-3xl mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-mono mb-3">
            <HelpCircle className="w-4 h-4 text-cyan-400" /> {t("brands.guide_eyebrow", "Technical Selection Methodology")}
          </span>
          <h2 className="font-heading font-black text-2xl sm:text-3xl text-white tracking-tight">
            {t("brands.guide_title", "How to Compare Laser Manufacturers")}
          </h2>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {t("brands.guide_desc", "When choosing a laser engraving machine manufacturer, technical suitability depends entirely on your specific substrate materials, optical power requirements, production volume, and safety workspace. No single brand or source fits every workshop.")}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs text-slate-300">
          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-sm text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> {t("brands.guide_c1_title", "1. Laser Technology & Wavelength")}
            </h3>
            <p className="leading-relaxed text-slate-300">
              {t("brands.guide_c1_text", "Diode lasers (455nm) excel at wood, dark acrylic, and leather craft. CO2 lasers (10,600nm) cut clear acrylic, wood, and glass effortlessly. Fiber/MOPA lasers (1064nm) are required for raw metal annealing and titanium color marking.")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-sm text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> {t("brands.guide_c2_title", "2. Optical Power vs Beam Spot")}
            </h3>
            <p className="leading-relaxed text-slate-300">
              {t("brands.guide_c2_text", "Higher optical output (e.g. 33W diode or 80W CO2) increases single-pass cutting depth, while smaller optical spots (0.01mm galvo or compressed diode) yield higher DPI photo detail.")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-sm text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> {t("brands.guide_c3_title", "3. Motion System & Scan Speed")}
            </h3>
            <p className="leading-relaxed text-slate-300">
              {t("brands.guide_c3_text", "Gantry-based XY plotters travel at 10,000–30,000 mm/min for wide bed cutting. Galvo mirror scanners achieve 90,000–420,000 mm/min for ultra-fast part marking.")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-sm text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> {t("brands.guide_c4_title", "4. Software Platform Compatibility")}
            </h3>
            <p className="leading-relaxed text-slate-300">
              {t("brands.guide_c4_text", "Industry standard control software includes LightBurn (GRBL, DSP, and Galvo modules) and EZCAD. Verify whether a manufacturer supports native LightBurn control or relies on proprietary cloud software.")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-sm text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> {t("brands.guide_c5_title", "5. Safety Class & Enclosures")}
            </h3>
            <p className="leading-relaxed text-slate-300">
              {t("brands.guide_c5_text", "Class 1 fully enclosed units feature safety interlocks and integrated smoke extraction for office use. Class 4 open-frame engravers require protective safety hoods, OD6+ wavelength eyewear, and active exhaust ducting.")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-sm text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> {t("brands.guide_c6_title", "6. Support & Consumables")}
            </h3>
            <p className="leading-relaxed text-slate-300">
              {t("brands.guide_c6_text", "Evaluate replacement glass tube availability, mirror optics, swappable diode modules, and warranty response times for long-term commercial reliability.")}
            </p>
          </div>
        </div>
      </div>

      {/* Disclosures & Trust Card */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 mb-16 text-xs text-slate-400 space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold uppercase tracking-wider text-[11px]">
          <ShieldAlert className="w-4 h-4 text-cyan-400" /> {t("brands.disclosure_title", "Editorial Disclosure & Independence Notice")}
        </div>
        <p className="leading-relaxed">
          {t("brands.disclosure_p1", "Laserhuis publishes hands-on reviews, specification-based overviews, and manufacturer reference information. Each content item is labeled according to its source and testing status. A brand listing does not imply an official endorsement or commercial partnership unless explicitly stated.")}
        </p>
        <p className="leading-relaxed pt-1 border-t border-slate-900 text-slate-500">
          {t("brands.disclosure_p2", "*Affiliate Disclosure: Some external links on Laserhuis are referral affiliate links. Clicking an affiliate link does not alter the price you pay. Commercial or affiliate relationships do not influence review conclusions, benchmark results, or technical testing ratings.")}
        </p>
      </div>

      {/* Manufacturer Collaboration & Inquiry Form */}
      <div id="inquiry" className="grid lg:grid-cols-[1fr_1.2fr] gap-6 items-start">
        <div className="bg-gradient-to-br from-cyan-950/40 to-slate-900 border border-cyan-900/40 rounded-2xl p-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-orange-500/40 bg-orange-500/10 text-orange-300 text-xs font-mono mb-4">
            <Package className="w-3.5 h-3.5" /> {t("brands.partner_eyebrow", "For Manufacturers & Brand Representatives")}
          </span>
          <h2 className="font-heading font-black text-2xl text-white mb-3">{t("brands.partner_title", "Partner with Laserhuis")}</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            {t("brands.partner_desc", "Are you a machine manufacturer or hardware brand? Send us a unit for independent bench testing, detailed written documentation, and video coverage.")}
          </p>
          <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> {t("brands.partner_b1", "Hands-on lab bench testing & focal optics inspection")}</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> {t("brands.partner_b2", "Permanent dedicated review page & parameter inclusion")}</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> {t("brands.partner_b3", "Hands-on video testing shared on YouTube & site")}</li>
          </ul>
        </div>

        <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-7 space-y-4" data-testid="brand-inquiry-form">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t("brands.form_name", "Your Name")} testId="brand-name" value={form.name} onChange={(v) => set("name", v)} />
            <Field label={t("brands.form_company", "Company / Manufacturer")} testId="brand-company" value={form.company} onChange={(v) => set("company", v)} />
          </div>
          <Field label={t("brands.form_email", "Business Email")} type="email" testId="brand-email" value={form.email} onChange={(v) => set("email", v)} />
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">{t("brands.form_category", "Machine Category")}</label>
            <select data-testid="brand-machine-type" value={form.machineType} onChange={(e) => set("machineType", e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500">
              {MACHINE_TYPES.map((m) => <option key={m.label}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">{t("brands.form_message", "Inquiry Message")}</label>
            <textarea data-testid="brand-message" value={form.message} onChange={(e) => set("message", e.target.value)} rows={4} placeholder={t("brands.form_placeholder", "Describe the laser engraver or machine model for review collaboration...")} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500" />
          </div>
          <button type="submit" disabled={loading} data-testid="brand-submit" className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold shadow-[0_0_18px_rgba(249,115,22,0.35)] transition-colors disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {t("brands.submit_btn", "Submit Manufacturer Inquiry")}
          </button>
        </form>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, type = "text", testId }) => (
  <div>
    <label className="text-xs text-slate-500 mb-1.5 block">{label}</label>
    <input
      type={type}
      value={value}
      data-testid={testId}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
    />
  </div>
);

