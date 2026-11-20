// Titles, descriptions, H1 and intro text for every fixed page, in en / nl / fr.
// Used by PageSEO.jsx (in the browser) and prerender.js (static HTML for Google),
// so both always say the same thing. Keep titles under ~60 characters.

export const SEO_PAGES = {
  "/": {
    en: {
      title: "Laserhuis — Laser Engraving Settings, Tutorials & Reviews",
      description: "Master your laser with tested speed & power settings, LightBurn & EZCAD tutorials, honest machine reviews and a project gallery. Diode, CO2 & fiber.",
      h1: "The knowledge hub for laser makers",
      intro: "Laserhuis is a reference hub for diode, CO2 and fiber/galvo laser engraving: step-by-step LightBurn and EZCAD tutorials, tested material speed and power settings, and machine reviews.",
    },
    nl: {
      title: "Laserhuis — Lasergraveren: instellingen, handleidingen & reviews",
      description: "Geteste snelheid- en vermogensinstellingen, LightBurn- en EZCAD-handleidingen, eerlijke machine-reviews en een projectgalerij. Diode, CO2 en fiber.",
      h1: "Het kennisplatform voor lasermakers",
      intro: "Laserhuis is hét naslagwerk voor lasergraveren en lasersnijden met diode-, CO2- en fiberlasers: stap-voor-stap handleidingen voor LightBurn en EZCAD, geteste materiaalinstellingen en machine-reviews.",
    },
    fr: {
      title: "Laserhuis — Gravure laser : réglages, tutoriels et avis",
      description: "Réglages de vitesse et puissance testés, tutoriels LightBurn et EZCAD, avis honnêtes sur les machines et galerie de projets. Diode, CO2 et fibre.",
      h1: "La plateforme de référence pour les makers laser",
      intro: "Laserhuis est une référence pour la gravure et la découpe laser diode, CO2 et fibre : tutoriels pas à pas LightBurn et EZCAD, réglages de matériaux testés et avis sur les machines.",
    },
  },
  "/fiber-laser": {
    en: {
      title: "Fiber Laser Guide: MOPA Settings & Metal Parameters | Laserhuis",
      description: "Technical reference for 1064nm fiber and MOPA galvo lasers. Tested speed, power, frequency (kHz) and pulse-width (ns) parameters for metals.",
      h1: "Fiber laser engraving guide: machines, MOPA settings & metal parameters",
      intro: "Speed, power, frequency (kHz) and pulse width (ns) for stainless steel, brass, titanium and aluminium on 1064nm fiber and MOPA galvo lasers.",
    },
    nl: {
      title: "Fiberlaser gids: MOPA-instellingen & metaalparameters | Laserhuis",
      description: "Technisch naslagwerk voor 1064nm fiber- en MOPA-galvolasers. Geteste snelheid, vermogen, frequentie (kHz) en pulsduur (ns) voor metalen.",
      h1: "Fiberlaser graveren: machines, MOPA-instellingen en metaalparameters",
      intro: "Snelheid, vermogen, frequentie (kHz) en pulsduur (ns) voor rvs, messing, titanium en aluminium op 1064nm fiber- en MOPA-galvolasers.",
    },
    fr: {
      title: "Guide laser fibre : réglages MOPA et métaux | Laserhuis",
      description: "Référence technique pour lasers fibre 1064 nm et MOPA galvo. Vitesse, puissance, fréquence (kHz) et durée d'impulsion (ns) testées pour les métaux.",
      h1: "Guide de gravure laser fibre : machines, réglages MOPA et métaux",
      intro: "Vitesse, puissance, fréquence (kHz) et durée d'impulsion (ns) pour l'inox, le laiton, le titane et l'aluminium sur lasers fibre 1064 nm et MOPA galvo.",
    },
  },
  "/tutorials": {
    en: {
      title: "Laser Engraving & Cutting Tutorials, Step by Step | Laserhuis",
      description: "Learn laser engraving and cutting step by step: LightBurn, EZCAD, diode, CO2 and fiber laser guides with exact settings and failure modes.",
      h1: "Laser engraving & cutting tutorials",
      intro: "Practical laser projects across diode, CO2 and fiber workflows, each with exact settings, step-by-step instructions and safety notes.",
    },
    nl: {
      title: "Handleidingen lasergraveren & lasersnijden | Laserhuis",
      description: "Leer stap voor stap lasergraveren en lasersnijden: LightBurn, EZCAD, diode-, CO2- en fiberlaser handleidingen met exacte instellingen.",
      h1: "Handleidingen lasergraveren en lasersnijden",
      intro: "Praktische laserprojecten voor diode, CO2 en fiber, elk met exacte instellingen, stap-voor-stap instructies en veiligheidstips.",
    },
    fr: {
      title: "Tutoriels gravure et découpe laser pas à pas | Laserhuis",
      description: "Apprenez la gravure et la découpe laser pas à pas : guides LightBurn, EZCAD, laser diode, CO2 et fibre avec réglages exacts.",
      h1: "Tutoriels de gravure et découpe laser",
      intro: "Projets laser pratiques en diode, CO2 et fibre, chacun avec réglages exacts, instructions pas à pas et consignes de sécurité.",
    },
  },
  "/materials": {
    en: {
      title: "Laser Speed & Power Settings by Material | Laserhuis",
      description: "Tested starting settings for wood, acrylic, slate, leather, glass and metal on diode, CO2 and fiber lasers. LightBurn and EZCAD speed & power chart.",
      h1: "Laser speed & power settings by material",
      intro: "Starting parameters by laser type and material. Always test on scrap first: power scales with your machine's wattage.",
    },
    nl: {
      title: "Laserinstellingen per materiaal: snelheid & vermogen | Laserhuis",
      description: "Geteste startinstellingen voor hout, acryl, leisteen, leer, glas en metaal op diode-, CO2- en fiberlasers. Tabel voor LightBurn en EZCAD.",
      h1: "Laserinstellingen per materiaal: snelheid en vermogen",
      intro: "Startparameters per lasertype en materiaal. Test altijd eerst op restmateriaal: het vermogen schaalt met het wattage van je machine.",
    },
    fr: {
      title: "Réglages laser par matériau : vitesse et puissance | Laserhuis",
      description: "Réglages de départ testés pour bois, acrylique, ardoise, cuir, verre et métal sur lasers diode, CO2 et fibre. Tableau LightBurn et EZCAD.",
      h1: "Réglages laser par matériau : vitesse et puissance",
      intro: "Paramètres de départ par type de laser et matériau. Testez toujours sur une chute : la puissance dépend de la puissance de votre machine.",
    },
  },
  "/reviews": {
    en: {
      title: "Laser Engraver Reviews & Machine Specs | Laserhuis",
      description: "Compare diode, CO2 and fiber laser engravers: hands-on tests and spec overviews of xTool, Sculpfun, OMTech, Genmitsu, Thunder Laser and more.",
      h1: "Laser engraver reviews & machine overviews",
      intro: "Hands-on tests and spec overviews of diode, CO2 and fiber laser machines: speed, power, work area, software and price.",
    },
    nl: {
      title: "Lasergraveermachine reviews & specificaties | Laserhuis",
      description: "Vergelijk diode-, CO2- en fiberlasers: praktijktests en specificaties van xTool, Sculpfun, OMTech, Genmitsu, Thunder Laser en meer.",
      h1: "Reviews en overzichten van lasermachines",
      intro: "Praktijktests en specificatie-overzichten van diode-, CO2- en fiberlasers: snelheid, vermogen, werkgebied, software en prijs.",
    },
    fr: {
      title: "Avis graveurs laser et fiches techniques | Laserhuis",
      description: "Comparez les graveurs laser diode, CO2 et fibre : tests et fiches techniques de xTool, Sculpfun, OMTech, Genmitsu, Thunder Laser et plus.",
      h1: "Avis et fiches des machines laser",
      intro: "Tests pratiques et fiches techniques de machines laser diode, CO2 et fibre : vitesse, puissance, zone de travail, logiciel et prix.",
    },
  },
  "/reviews/kintix": {
    en: {
      title: "Genmitsu Kintix 10W Galvo Laser Review | Laserhuis",
      description: "Hands-on review of the Genmitsu Kintix hybrid galvo laser: speed, power accuracy, build quality, rotary and LightBurn compatibility.",
      h1: "Genmitsu Kintix 10W galvo laser review",
      intro: "The Genmitsu Kintix fires a 455nm blue diode through high-speed galvo mirrors on a motorised Z-axis, reaching up to 90,000 mm/min marking speed.",
    },
    nl: {
      title: "Genmitsu Kintix 10W galvolaser review | Laserhuis",
      description: "Praktijkreview van de Genmitsu Kintix hybride galvolaser: snelheid, vermogen, bouwkwaliteit, rotary en LightBurn-compatibiliteit.",
      h1: "Review: Genmitsu Kintix 10W galvolaser",
      intro: "De Genmitsu Kintix stuurt een 455nm blauwe diode via snelle galvospiegels op een gemotoriseerde Z-as, tot 90.000 mm/min markeersnelheid.",
    },
    fr: {
      title: "Test du laser galvo Genmitsu Kintix 10W | Laserhuis",
      description: "Test pratique du laser galvo hybride Genmitsu Kintix : vitesse, précision de puissance, finition, rotary et compatibilité LightBurn.",
      h1: "Test du laser galvo Genmitsu Kintix 10W",
      intro: "Le Genmitsu Kintix envoie une diode bleue 455 nm via des miroirs galvo rapides sur un axe Z motorisé, jusqu'à 90 000 mm/min.",
    },
  },
  "/gallery": {
    en: {
      title: "Free Laser Engraving Designs & Project Gallery | Laserhuis",
      description: "Browse free laser engraving designs and finished projects: animals, portraits, quotes, mandalas and stone carvings, with recommended laser settings.",
      h1: "Laser engraving project & design gallery",
      intro: "Free images for laser engraving and CNC, grouped in albums with the recommended laser type for each.",
    },
    nl: {
      title: "Gratis lasergraveer-ontwerpen & projectgalerij | Laserhuis",
      description: "Bekijk gratis ontwerpen voor lasergraveren en afgewerkte projecten: dieren, portretten, quotes, mandala's en steengravures, met aanbevolen instellingen.",
      h1: "Galerij met lasergraveer-ontwerpen en projecten",
      intro: "Gratis afbeeldingen voor lasergraveren en CNC, gegroepeerd in albums met het aanbevolen lasertype per album.",
    },
    fr: {
      title: "Motifs de gravure laser gratuits et galerie | Laserhuis",
      description: "Parcourez des motifs gratuits pour la gravure laser : animaux, portraits, citations, mandalas et gravures sur pierre, avec réglages conseillés.",
      h1: "Galerie de motifs et projets de gravure laser",
      intro: "Images gratuites pour la gravure laser et la CNC, classées en albums avec le type de laser conseillé pour chacun.",
    },
  },
  "/videos": {
    en: {
      title: "Laser Engraving Videos & Machine Tests | Laserhuis",
      description: "Watch hands-on laser and CNC videos: unboxings, first engraving tests, galvo speed demos and LightBurn walkthroughs from the Laserhuis channel.",
      h1: "Laser engraving videos",
      intro: "Hands-on machine tests, tutorials and tool demos from the Laserhuis YouTube channel.",
    },
    nl: {
      title: "Video's lasergraveren & machinetests | Laserhuis",
      description: "Bekijk praktijkvideo's over lasers en CNC: unboxings, eerste graveertests, galvo-snelheidsdemo's en LightBurn-uitleg van het Laserhuis-kanaal.",
      h1: "Video's over lasergraveren",
      intro: "Praktijktests van machines, handleidingen en demo's van het Laserhuis YouTube-kanaal.",
    },
    fr: {
      title: "Vidéos gravure laser et tests de machines | Laserhuis",
      description: "Vidéos pratiques laser et CNC : déballages, premiers tests de gravure, démos de vitesse galvo et prise en main de LightBurn par Laserhuis.",
      h1: "Vidéos de gravure laser",
      intro: "Tests de machines, tutoriels et démos de la chaîne YouTube Laserhuis.",
    },
  },
  "/brands": {
    en: {
      title: "Laser Engraver Brands & Manufacturers Compared | Laserhuis",
      description: "Compare laser engraver brands across diode, CO2, fiber and MOPA: xTool, Ortur, Sculpfun, OMTech, Gweike, EM-Smart and more.",
      h1: "Laser engraver brands & manufacturers",
      intro: "A directory of laser engraving manufacturers across diode, CO2, fiber and MOPA technologies, with links to reviews and machine guides.",
    },
    nl: {
      title: "Merken lasergraveermachines vergeleken | Laserhuis",
      description: "Vergelijk merken van lasergraveermachines: diode, CO2, fiber en MOPA. xTool, Ortur, Sculpfun, OMTech, Gweike, EM-Smart en meer.",
      h1: "Merken en fabrikanten van lasergraveermachines",
      intro: "Overzicht van fabrikanten van lasergraveermachines met diode-, CO2-, fiber- en MOPA-technologie, met links naar reviews en gidsen.",
    },
    fr: {
      title: "Marques de graveurs laser comparées | Laserhuis",
      description: "Comparez les marques de graveurs laser diode, CO2, fibre et MOPA : xTool, Ortur, Sculpfun, OMTech, Gweike, EM-Smart et plus.",
      h1: "Marques et fabricants de graveurs laser",
      intro: "Annuaire des fabricants de graveurs laser diode, CO2, fibre et MOPA, avec liens vers les avis et les guides machines.",
    },
  },
  "/about": {
    en: {
      title: "About Laserhuis — Editorial Policy & Testing Method",
      description: "Who is behind Laserhuis: our editorial policy, how we test machines, affiliate disclosure and laser safety rules.",
      h1: "About Laserhuis",
      intro: "Our editorial approach, how we test machines and settings, our affiliate disclosure and the laser safety rules we follow.",
    },
    nl: {
      title: "Over Laserhuis — redactiebeleid & testmethode",
      description: "Wie zit er achter Laserhuis: ons redactiebeleid, hoe we machines testen, affiliate-transparantie en laserveiligheidsregels.",
      h1: "Over Laserhuis",
      intro: "Onze redactionele aanpak, hoe we machines en instellingen testen, onze affiliate-transparantie en de veiligheidsregels die we volgen.",
    },
    fr: {
      title: "À propos de Laserhuis — ligne éditoriale et tests",
      description: "Qui est derrière Laserhuis : notre ligne éditoriale, notre méthode de test, la transparence sur l'affiliation et les règles de sécurité laser.",
      h1: "À propos de Laserhuis",
      intro: "Notre approche éditoriale, notre façon de tester machines et réglages, notre transparence sur l'affiliation et nos règles de sécurité.",
    },
  },
  "/compare": {
    en: {
      title: "Compare Laser Engravers Side by Side | Laserhuis",
      description: "Compare laser engravers side by side: power, work area, laser type, controller, software and price, before you buy.",
      h1: "Compare laser engravers",
      intro: "Put diode, CO2 and fiber laser machines side by side: power, work area, controller, software compatibility and price.",
    },
    nl: {
      title: "Lasergraveermachines naast elkaar vergelijken | Laserhuis",
      description: "Vergelijk lasergraveermachines naast elkaar: vermogen, werkgebied, lasertype, controller, software en prijs, vóór je koopt.",
      h1: "Lasergraveermachines vergelijken",
      intro: "Zet diode-, CO2- en fiberlasers naast elkaar: vermogen, werkgebied, controller, softwarecompatibiliteit en prijs.",
    },
    fr: {
      title: "Comparer les graveurs laser côte à côte | Laserhuis",
      description: "Comparez les graveurs laser côte à côte : puissance, zone de travail, type de laser, contrôleur, logiciel et prix, avant d'acheter.",
      h1: "Comparer les graveurs laser",
      intro: "Comparez les machines laser diode, CO2 et fibre : puissance, zone de travail, contrôleur, compatibilité logicielle et prix.",
    },
  },
  "/favourites": {
    noindex: true,
    en: { title: "Your Saved Settings & Tutorials | Laserhuis", description: "Your saved material settings, tutorials and reviews.", h1: "Saved", intro: "" },
    nl: { title: "Je bewaarde instellingen & handleidingen | Laserhuis", description: "Je bewaarde materiaalinstellingen, handleidingen en reviews.", h1: "Favorieten", intro: "" },
    fr: { title: "Vos réglages et tutoriels enregistrés | Laserhuis", description: "Vos réglages de matériaux, tutoriels et avis enregistrés.", h1: "Favoris", intro: "" },
  },
  "/sainsmart": {
    en: {
      title: "SainSmart Genmitsu CNC Routers, Bits & 3D Printers | Laserhuis",
      description: "Hands-on look at SainSmart Genmitsu CNC routers (incl. PROVerXL 4030S with 710W spindle), carbide bits and the Ender-3 V3 SE 3D printer.",
      h1: "SainSmart Genmitsu CNC routers, bits & 3D printers",
      intro: "Testing and overviews of the Genmitsu PROVerXL 4030S CNC router kit, 3018-PROVer, laser air-assist pumps, carbide end mills and Ender-3 V3 SE.",
    },
    nl: {
      title: "SainSmart Genmitsu CNC-frezen, frezen & 3D-printers | Laserhuis",
      description: "Praktijkervaring met SainSmart Genmitsu CNC-machines (o.a. PROVerXL 4030S met 710W spindel), hardmetalen frezen en de Ender-3 V3 SE.",
      h1: "SainSmart Genmitsu CNC-machines, frezen en 3D-printers",
      intro: "Tests en overzichten van de Genmitsu PROVerXL 4030S CNC-bouwkit, 3018-PROVer, air-assist pompen, hardmetalen frezen en Ender-3 V3 SE.",
    },
    fr: {
      title: "SainSmart Genmitsu : CNC, fraises et imprimantes 3D | Laserhuis",
      description: "Prise en main des CNC SainSmart Genmitsu (dont PROVerXL 4030S avec broche 710W), fraises carbure et imprimante 3D Ender-3 V3 SE.",
      h1: "SainSmart Genmitsu : fraiseuses CNC, fraises et imprimantes 3D",
      intro: "Tests et fiches du kit CNC Genmitsu PROVerXL 4030S, de la 3018-PROVer, des pompes air assist, des fraises carbure et de l'Ender-3 V3 SE.",
    },
  },
  "/sainsmart/cnc-calculator": {
    en: {
      title: "CNC Feeds & Speeds Calculator for Genmitsu | Laserhuis",
      description: "Free CNC feeds and speeds calculator: spindle RPM, feed rate, chip load, stepover and depth of cut for Genmitsu routers and carbide end mills.",
      h1: "CNC feeds & speeds calculator",
      intro: "Spindle RPM, feed rate, chip load, stepover and depth of cut for SainSmart Genmitsu CNC routers and carbide end mills in wood, aluminium and plastics.",
    },
    nl: {
      title: "CNC-voedingen & toerentallen calculator | Laserhuis",
      description: "Gratis CNC-calculator: spindeltoerental, voeding, spaandikte, stepover en snedediepte voor Genmitsu-machines en hardmetalen frezen.",
      h1: "CNC-calculator voor voeding en toerental",
      intro: "Spindeltoerental, voedingssnelheid, spaandikte, stepover en snedediepte voor SainSmart Genmitsu CNC-machines in hout, aluminium en kunststof.",
    },
    fr: {
      title: "Calculateur CNC vitesses et avances Genmitsu | Laserhuis",
      description: "Calculateur CNC gratuit : vitesse de broche, avance, charge par dent, pas latéral et profondeur de passe pour Genmitsu et fraises carbure.",
      h1: "Calculateur CNC de vitesses et avances",
      intro: "Vitesse de broche, avance, charge par dent, pas latéral et profondeur de passe pour CNC SainSmart Genmitsu dans le bois, l'aluminium et les plastiques.",
    },
  },
  "/em-smart": {
    en: {
      title: "EM-Smart Fiber & Dual-Source Desktop Lasers | Laserhuis",
      description: "EM-Smart 20W/30W fiber lasers, DualSE fiber + diode and AXI true-3D desktop engravers: compact galvo systems for metal marking.",
      h1: "EM-Smart fiber & dual-source desktop lasers",
      intro: "EM-Smart Basic 20W/30W fiber engravers, DualSE fiber + diode systems and AXI true-3D desktop lasers for jewellery, watchmaking and metal serial numbers.",
    },
    nl: {
      title: "EM-Smart fiber- en dual-source desktoplasers | Laserhuis",
      description: "EM-Smart 20W/30W fiberlasers, DualSE fiber + diode en AXI echte 3D-desktopgraveerders: compacte galvosystemen voor metaalmarkering.",
      h1: "EM-Smart fiber- en dual-source desktoplasers",
      intro: "EM-Smart Basic 20W/30W fibergraveerders, DualSE fiber + diode en AXI 3D-desktoplasers voor juwelen, uurwerken en serienummers op metaal.",
    },
    fr: {
      title: "Lasers de bureau EM-Smart fibre et double source | Laserhuis",
      description: "Lasers fibre EM-Smart 20W/30W, DualSE fibre + diode et graveurs 3D AXI : systèmes galvo compacts pour le marquage des métaux.",
      h1: "Lasers de bureau EM-Smart fibre et double source",
      intro: "Graveurs fibre EM-Smart Basic 20W/30W, systèmes DualSE fibre + diode et lasers 3D AXI pour la bijouterie, l'horlogerie et le marquage de numéros de série.",
    },
  },
  "/gweike": {
    en: {
      title: "Gweike Cloud Lasers: G2 Max Fiber, G3 CO2 & G6 | Laserhuis",
      description: "Gweike Cloud laser machines: G2 Max 50W fiber galvo, G3 Basic 55W CO2 cutter, M-Core and G6 Split MOPA fiber engravers.",
      h1: "Gweike Cloud laser machines",
      intro: "The Gweike Cloud line-up: G2 Max 50W galvo fiber, G3 Basic 55W CO2 cutter with 5MP camera, M-Core modular unit and G6 Split MOPA tower.",
    },
    nl: {
      title: "Gweike Cloud lasers: G2 Max fiber, G3 CO2 & G6 | Laserhuis",
      description: "Gweike Cloud lasermachines: G2 Max 50W fiber galvo, G3 Basic 55W CO2-snijder, M-Core en G6 Split MOPA-fibergraveerders.",
      h1: "Gweike Cloud lasermachines",
      intro: "Het Gweike Cloud-gamma: G2 Max 50W galvo-fiber, G3 Basic 55W CO2-snijder met 5MP-camera, modulaire M-Core en G6 Split MOPA-toren.",
    },
    fr: {
      title: "Lasers Gweike Cloud : G2 Max fibre, G3 CO2 et G6 | Laserhuis",
      description: "Machines laser Gweike Cloud : G2 Max fibre galvo 50W, découpeuse CO2 G3 Basic 55W, M-Core et graveurs fibre MOPA G6 Split.",
      h1: "Machines laser Gweike Cloud",
      intro: "La gamme Gweike Cloud : G2 Max fibre galvo 50W, découpeuse CO2 G3 Basic 55W avec caméra 5MP, module M-Core et tour MOPA G6 Split.",
    },
  },
};

export const NOT_FOUND_PAGE = {
  en: { title: "Page not found | Laserhuis", description: "This page does not exist. Browse Laserhuis tutorials, material settings and machine reviews instead." },
  nl: { title: "Pagina niet gevonden | Laserhuis", description: "Deze pagina bestaat niet. Bekijk de handleidingen, materiaalinstellingen en machine-reviews van Laserhuis." },
  fr: { title: "Page introuvable | Laserhuis", description: "Cette page n'existe pas. Consultez les tutoriels, réglages de matériaux et avis machines de Laserhuis." },
};

// Words used when building titles for tutorial and review pages.
export const SEO_WORDS = {
  en: { tutorial: "Laserhuis Tutorial", review: "Review: Specs, Speed Tests & Verdict", overview: "Specs, Features & Overview", home: "Home", tutorials: "Tutorials", reviews: "Reviews", updated: "Last updated", related: "Related tutorials" },
  nl: { tutorial: "Laserhuis handleiding", review: "review: specificaties, snelheidstests & oordeel", overview: "specificaties, functies & overzicht", home: "Home", tutorials: "Handleidingen", reviews: "Reviews", updated: "Laatst bijgewerkt", related: "Gerelateerde handleidingen" },
  fr: { tutorial: "Tutoriel Laserhuis", review: "avis : caractéristiques, tests de vitesse et verdict", overview: "caractéristiques et présentation", home: "Accueil", tutorials: "Tutoriels", reviews: "Avis", updated: "Mis à jour", related: "Tutoriels associés" },
};

export const pageSeo = (path, lang = "en") => {
  const entry = SEO_PAGES[path];
  if (!entry) return null;
  return { ...(entry[lang] || entry.en), noindex: !!entry.noindex };
};
