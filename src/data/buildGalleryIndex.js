import fs from 'fs';
import path from 'path';

const outJson = path.join(process.cwd(), 'src/data/galleryData.json');
const manifestPath = path.join(process.cwd(), 'src/data/zipManifest.json');
const galleryDir = path.join(process.cwd(), 'public/gallery');

const categoryMetadata = {
  "AAA_Humingbird": { title: "Hummingbird Engravings & Vector Line Art", cat: "Nature & Wildlife", laser: "Diode / CO2 254 DPI", desc: "High-detail hummingbird illustrations optimized for delicate wood veneer, slate, and glass etching." },
  "animals cute": { title: "Cute Animal Portraits & Craft Photos", cat: "Cute & Character", laser: "Diode / CO2", desc: "Adorable animal artwork perfect for nursery signage, wooden keychains, and laser-cut children decor." },
  "animals on wood": { title: "Realistically Carved Wood Wildlife", cat: "Wood & Relief", laser: "CO2 3D Grayscale", desc: "Detailed wildlife compositions tailored for Baltic birch, walnut, and 3D relief laser engraving." },
  "animals_simple": { title: "Minimalist Animal Silhouette Line Art", cat: "Minimalist & Vectors", laser: "Vector Score / Cut", desc: "Clean vector silhouettes suitable for high-speed laser scoring, vinyl cutting, and acrylic edge-lit designs." },
  "Animals_Sketched": { title: "Hand-Drawn & Sketched Wildlife Artwork", cat: "Artistic & Sketches", laser: "Diode / Fiber Engrave", desc: "Intricate cross-hatch sketch portraits optimized for Stucki dithering on slate coasters and basswood." },
  "birds": { title: "Avian & Feathered Bird Engravings", cat: "Nature & Wildlife", laser: "CO2 / Fiber Galvo", desc: "High-contrast eagle, owl, and songbird motifs for custom wood panels and anodized aluminum marking." },
  "bloated animals carved": { title: "Chubby & 3D Carved Animal Reliefs", cat: "3D Reliefs", laser: "3D Grayscale Pass", desc: "Whimsical volumetric animal reliefs engineered for multi-pass 3D grayscale laser carving on hard woods." },
  "Capibara": { title: "Capybara Fan Art & Cute Laser Photos", cat: "Cute & Character", laser: "Diode / CO2", desc: "Charming capybara engravings and cutouts for coasters, desk ornaments, and viral giftware." },
  "carved_characters": { title: "Intricate Carved Fantasy Characters", cat: "Fantasy & Characters", laser: "CO2 300 DPI", desc: "Deep-carved character portraits and relief figures designed for timber plaques and leather patches." },
  "cats": { title: "Feline & Cat Engraving Collection", cat: "Pets & Animals", laser: "Diode / CO2", desc: "Comprehensive feline artwork library featuring playful kittens, realistic cat portraits, and line art." },
  "crystalized": { title: "Geometric & Crystalline Polygon Art", cat: "Geometric & Modern", laser: "Fiber / MOPA Color", desc: "Geometric facet artwork optimized for MOPA fiber color marking on titanium and acrylic edge engraving." },
  "cute kids2": { title: "Charming Children & Family Artwork", cat: "Cute & Character", laser: "Diode / CO2", desc: "Whimsical children graphics ideal for personalized memory boxes, wall hangings, and custom gifts." },
  "fake news": { title: "Satirical Headline & Typography Signs", cat: "Typography & Humor", laser: "CO2 High Speed Vector", desc: "Humorous newspaper and headline layout designs for man caves, workshops, and funny wooden plaques." },
  "fantasy animals": { title: "Mythical & Fantasy Animal Artwork", cat: "Fantasy & Characters", laser: "CO2 / MOPA Fiber", desc: "Dragons, phoenixes, and legendary beasts styled for dark slate, metal cards, and wood carving." },
  "flowers_round": { title: "Round Floral Mandalas & Botanical Plates", cat: "Botanical & Mandalas", laser: "CO2 / Diode Vector", desc: "Symmetrical circular floral motifs and botanical frames for coasters, mirrors, and wall art." },
  "funny zone rules": { title: "Humorous Garage & Workshop Signs", cat: "Typography & Humor", laser: "CO2 Fill / Vector", desc: "Witty zone rules and garage signage templates for wood burning, metal signs, and workshop plaques." },
  "Kings and queens": { title: "Royal Crown & Regal Figure Engravings", cat: "Historical & Royal", laser: "Fiber Galvo / CO2", desc: "Regal crests, chess pieces, and historical monarch artwork for brass coins and leather work." },
  "knitted animals": { title: "Textured Knitted & Woven Animal Art", cat: "Texture & Weave", laser: "High DPI Raster", desc: "High-definition 3D texture captures mimicking hand-knitted fabric, optimal for wood photo burning." },
  "Laserhuis_animals_special": { title: "Laserhuis Exclusive Animal Art Master Vault", cat: "Laserhuis Originals", laser: "Multi-Source Optimized", desc: "Curated flagship animal artworks engineered directly by Laserhuis for ultra-high resolution results." },
  "Laserhuis_Faces_2_special": { title: "Laserhuis Portrait Master Collection Vol. 2", cat: "Laserhuis Originals", laser: "Photo Raster Dithered", desc: "High-contrast photorealistic human and character portraits pre-dithered for instant laser engraving." },
  "Laserhuis_Faces_special": { title: "Laserhuis Portrait Master Collection Vol. 1", cat: "Laserhuis Originals", laser: "Photo Raster Dithered", desc: "Flagship portrait raster engravings with optimized Jarvis dithering for granite, slate, and maple." },
  "macro animals": { title: "Extreme Close-Up Macro Animal Details", cat: "Macro & Textures", laser: "CO2 400 DPI", desc: "Hyper-detailed iris, fur, and feather macro close-ups for high-end exhibition laser pieces." },
  "macro insects": { title: "Macro Insect & Beetle Fiber Engravings", cat: "Macro & Textures", laser: "Fiber MOPA Deep Mark", desc: "Detailed beetle wings, dragonflies, and micro insects designed for fiber laser coin minting and brass." },
  "mystical creatures": { title: "Ethereal & Mystical Creature Designs", cat: "Fantasy & Characters", laser: "CO2 / Diode", desc: "Enchanted forest spirits and mythical beasts for wood burning, lightboxes, and glass etching." },
  "owl and more": { title: "Wise Owls & Night Bird Artwork Collection", cat: "Nature & Wildlife", laser: "Diode 10W+ / CO2", desc: "Intricate feather details and majestic owl portrait engravings for wooden clocks and plaques." },
  "quotes_general": { title: "Inspirational & Classic Quote Typography", cat: "Typography & Quotes", laser: "High Speed Line Score", desc: "Beautiful hand-lettered quotes and inspirational typography for home decor, cutting boards, and gifts." },
  "quotes_gifts": { title: "Heartfelt Gift & Celebration Typography", cat: "Typography & Quotes", laser: "Vector Score / Engrave", desc: "Custom gift quotes for weddings, anniversaries, Mother/Father day plaques, and personalized keepsakes." },
  "skeleton man": { title: "Anatomical & Gothic Skeleton Artwork", cat: "Gothic & Dark Art", laser: "Fiber Galvo / Slate", desc: "Detailed skull and anatomical skeleton artwork suited for Halloween decor, rock merchandise, and slate." },
  "Sketchy animals": { title: "Dynamic Pencil Sketch Animal Portrayals", cat: "Artistic & Sketches", laser: "Diode / CO2", desc: "Expressive sketch-style animal graphics with textured shading for canvas, leather, and hardwood." },
  "sorting good": { title: "Organized Workshop & Storage Label Vectors", cat: "Workshop & Utilities", laser: "Fast Vector Cut", desc: "Utility sorting icons, bin labels, and storage organizer vector templates for laser cutting." },
  "specials_art_skulls": { title: "Ornate Artistic Skull & Calavera Motifs", cat: "Gothic & Dark Art", laser: "Fiber Galvo / MOPA", desc: "Sugar skulls, ornate filigree skulls, and artistic bone carvings for custom guitar plates and metal." },
  "specials_eye": { title: "Mystic Eye & Iris Macro Focal Engravings", cat: "Macro & Textures", laser: "Glass / Slate Etch", desc: "Detailed human and feline iris focal images formatted for round stone coasters and glass mirrors." },
  "specials_square": { title: "Square Geometric Frame & Tile Photos", cat: "Geometric & Modern", laser: "Coaster & Tile Engrave", desc: "Seamless square tile graphics, coasters, and trivet artwork for ceramic tiles, slate, and wood." },
  "sport_extra": { title: "Dynamic Sports & Action Silhouette Art", cat: "Sports & Action", laser: "CO2 Fast Vector", desc: "High-energy athletic action poses for trophy plaques, sports team gear, and custom wall displays." },
  "sporty stones": { title: "Stone-Engraved Sports & Athletics Motifs", cat: "Sports & Action", laser: "Slate / Granite Etch", desc: "Bold sports logos and athlete artwork formatted for laser engraving on natural river stone and slate." },
  "stone carvings": { title: "Architectural Stone & Marble Relief Designs", cat: "Stone & Relief", laser: "Granite / Marble Pass", desc: "Deep contrast stone relief templates optimized for black granite headstones, marble tiles, and slate." },
  "stone carvings animals_extra": { title: "Wildlife Stone Carving Master Collection", cat: "Stone & Relief", laser: "Slate / Granite Etch", desc: "Photorealistic animal engravings formatted specifically for high contrast on dark stone substrates." },
  "stone carvings_mystic figures": { title: "Ancient Mystic Stone Figure Carvings", cat: "Historical & Royal", laser: "Granite / Slate Etch", desc: "Ancient runes, petroglyphs, and stone idols formatted for deep laser etching on basalt and slate." },
  "stone sports": { title: "Athletic Crests & Sports Medallion Etchings", cat: "Sports & Action", laser: "Slate / Metal Coin", desc: "Medallions, crests, and sports achievements for stone coasters and custom laser awards." },
  "stranger animals": { title: "Exotic & Unique Creature Illustrative Artwork", cat: "Nature & Wildlife", laser: "Diode / CO2", desc: "Unusual wildlife species and artistic animal hybrids for distinct maker projects and conversation pieces." },
  "tree_humans": { title: "Tree of Life & Ent Fantasy Carvings", cat: "Nature & Wildlife", laser: "CO2 3D Grayscale", desc: "Symbolic Tree of Life art, roots, and wood spirit ent faces for 3D wood relief carving." },
  "viking": { title: "Norse Viking Crests & Runes Engravings", cat: "Historical & Royal", laser: "Fiber Galvo / Wood", desc: "Viking shields, Valknut runes, Thor hammers, and Norse mythology art for axe handles and leather." },
  "young boy and girl": { title: "Heartwarming Children & Youth Figures", cat: "Cute & Character", laser: "Diode / CO2", desc: "Gentle youth portraits and childhood memories for family keepsake boxes, nursery plaques, and gifts." }
};

function encodeGalleryPath(folder, filename) {
  return `/gallery/${encodeURIComponent(folder)}/${encodeURIComponent(filename)}`;
}

if (!fs.existsSync(galleryDir)) {
  fs.mkdirSync(galleryDir, { recursive: true });
}

let zipManifest = {};
if (fs.existsSync(manifestPath)) {
  try {
    zipManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  } catch (e) {
    zipManifest = {};
  }
}

const localFolders = fs.readdirSync(galleryDir).filter(f => {
  try {
    return fs.statSync(path.join(galleryDir, f)).isDirectory();
  } catch (e) {
    return false;
  }
});

const allFolders = Array.from(new Set([...Object.keys(zipManifest), ...localFolders])).sort((a, b) =>
  a.toLowerCase().localeCompare(b.toLowerCase())
);

const albumsList = [];

for (const folder of allFolders) {
  const folderPath = path.join(galleryDir, folder);
  const localFiles = fs.existsSync(folderPath)
    ? fs.readdirSync(folderPath).filter(f =>
        !f.startsWith('.') &&
        !f.startsWith('laserhuis_image_') &&
        /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(f)
      ).sort()
    : [];

  const localSet = new Set(localFiles);
  const manifestItems = zipManifest[folder] || [];
  const manifestFilenames = manifestItems.map(item => item.filename);

  // Combine manifest filenames with any extra local files
  const combinedFilenames = manifestFilenames.length > 0
    ? Array.from(new Set([...manifestFilenames]))
    : localFiles;

  const fallbackLocalFile = localFiles.length > 0 ? localFiles[0] : null;
  const fallbackLocalUrl = fallbackLocalFile ? encodeGalleryPath(folder, fallbackLocalFile) : null;

  const images = combinedFilenames.map((fname, idx) => {
    // Check if exact filename or sanitized variant exists locally
    const sanitizedVariant = fname.replace(/[^\w\s.-]/g, '_');
    const actualLocalName = localSet.has(fname)
      ? fname
      : (localSet.has(sanitizedVariant) ? sanitizedVariant : null);

    const localUrl = actualLocalName
      ? encodeGalleryPath(folder, actualLocalName)
      : (localFiles.length > 0 ? encodeGalleryPath(folder, localFiles[idx % localFiles.length]) : null);

    return {
      id: `${folder}-${idx + 1}`,
      name: fname.replace(/[_]/g, ' ').replace(/[-]/g, ' ').replace(/\.[^/.]+$/, '').trim(),
      filename: fname,
      url: localUrl || encodeGalleryPath(folder, fname),
      localUrl: localUrl,
      localAvailable: Boolean(actualLocalName),
      subdomainPath: `/${encodeURIComponent(folder)}/${encodeURIComponent(fname)}`
    };
  });

  const cleanTitle = folder.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  const meta = categoryMetadata[folder] || {
    title: cleanTitle,
    cat: "Community Showcase",
    laser: "Universal Diode / CO2 / Fiber",
    desc: "Free laser engraving and CNC images."
  };

  const idSlug = 'alb-' + folder.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  albumsList.push({
    id: idSlug,
    folder: folder,
    name: meta.title,
    rawName: folder,
    category: meta.cat,
    recommendedLaser: meta.laser,
    description: meta.desc,
    cover: fallbackLocalUrl || (images.length > 0 ? images[0].url : null),
    localCover: fallbackLocalUrl,
    imageCount: images.length,
    localCount: localFiles.length,
    license: "100% Free for Personal & Commercial Use by Laserhuis.com",
    attribution: "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling.",
    images: images
  });
}

fs.writeFileSync(outJson, JSON.stringify(albumsList, null, 2), 'utf-8');
const totalImgs = albumsList.reduce((acc, a) => acc + a.imageCount, 0);
console.log(`Generated ${outJson} with ${albumsList.length} albums and ${totalImgs} real images!`);

