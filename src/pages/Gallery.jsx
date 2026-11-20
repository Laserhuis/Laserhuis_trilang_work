import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  FolderPlus,
  Folder,
  FolderUp,
  Upload,
  Download,
  ArrowLeft,
  ImageIcon,
  Loader2,
  Plus,
  Lock,
  Unlock,
  ShieldAlert,
  Star,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Trash2,
  RefreshCw,
  Server,
  FileCode,
  Globe,
  ExternalLink
} from "lucide-react";
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  OperationType,
  handleFirestoreError
} from "@/lib/firebase";
import { useLanguage } from "@/context/LanguageContext";
import galleryDataIndex from "@/data/galleryData.json";

const STORAGE_ALBUMS_KEY_V4 = "laserhuis_gallery_albums_v4";
const STORAGE_SUBDOMAIN_KEY = "laserhuis_gallery_subdomain_config";
const STORAGE_ADMIN_KEY = "laserhuis_admin_logged";
const DEFAULT_SUBDOMAIN_URL = "https://gallery.laserhuis.com";

// Ready-to-use PHP script that the Owner drops into the root of their subdomain (e.g. gallery.laserhuis.com/api.php)
const SUBDOMAIN_PHP_BRIDGE_CODE = `<?php
/**
 * Laserhuis.com — Official Subdomain Gallery Auto-Indexer & Upload Bridge (api.php)
 * Place this file in the root directory (public_html) of your subdomain (e.g. https://gallery.laserhuis.com/api.php).
 *
 * Features:
 * 1. GET  /api.php?action=list     -> Auto-detects all folders and images (.png, .jpg, .jpeg, .webp, .svg, .gif)
 * 2. POST /api.php?action=upload   -> Receives folder & image uploads directly from Laserhuis Gallery Owner UI
 * 3. GET  /api.php?action=download -> Streams raw binary image files with attachment headers & CORS
 */

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Laserhuis-Owner");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$action = isset($_GET['action']) ? $_GET['action'] : 'list';
$baseDir = __DIR__;
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https" : "http";
$baseUrl = $protocol . "://" . $_SERVER['HTTP_HOST'] . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\\\');

$validExts = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'];
$ignoredDirs = ['.', '..', '.well-known', 'cgi-bin', '.git', 'node_modules'];

if ($action === 'download') {
    $folder = isset($_GET['folder']) ? basename($_GET['folder']) : '';
    $file = isset($_GET['file']) ? basename($_GET['file']) : '';
    $filePath = $baseDir . DIRECTORY_SEPARATOR . $folder . DIRECTORY_SEPARATOR . $file;

    if (!$folder || !$file || !is_file($filePath)) {
        http_response_code(404);
        header("Content-Type: application/json");
        echo json_encode(["ok" => false, "error" => "File not found"]);
        exit;
    }

    $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
    $mimeMap = [
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'svg' => 'image/svg+xml',
        'gif' => 'image/gif'
    ];
    $mime = isset($mimeMap[$ext]) ? $mimeMap[$ext] : 'application/octet-stream';

    header("Content-Type: " . $mime);
    header('Content-Disposition: attachment; filename="' . addslashes($file) . '"');
    header("Content-Length: " . filesize($filePath));
    readfile($filePath);
    exit;
}

if ($action === 'upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json");

    // Support both multipart/form-data and JSON base64 uploads
    $uploadedFiles = [];

    if (!empty($_FILES['files'])) {
        $folder = isset($_POST['folder']) ? preg_replace('/[^a-zA-Z0-9_\\-\\s]/', '', trim($_POST['folder'])) : 'Uploaded_Album';
        if (!$folder) $folder = 'Uploaded_Album';
        $targetDir = $baseDir . DIRECTORY_SEPARATOR . $folder;
        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }

        $filesArr = $_FILES['files'];
        $count = is_array($filesArr['name']) ? count($filesArr['name']) : 1;

        for ($i = 0; $i < $count; $i++) {
            $origName = is_array($filesArr['name']) ? basename($filesArr['name'][$i]) : basename($filesArr['name']);
            $tmpName = is_array($filesArr['tmp_name']) ? $filesArr['tmp_name'][$i] : $filesArr['tmp_name'];
            $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
            if (!in_array($ext, $validExts)) continue;

            $destPath = $targetDir . DIRECTORY_SEPARATOR . $origName;
            if (move_uploaded_file($tmpName, $destPath)) {
                $uploadedFiles[] = [
                    "filename" => $origName,
                    "url" => $baseUrl . "/" . rawurlencode($folder) . "/" . rawurlencode($origName)
                ];
            }
        }

        echo json_encode(["ok" => true, "folder" => $folder, "uploaded" => $uploadedFiles]);
        exit;
    }

    $rawBody = file_get_contents("php://input");
    $payload = json_decode($rawBody, true);
    if ($payload && !empty($payload['folder']) && !empty($payload['files'])) {
        $folder = preg_replace('/[^a-zA-Z0-9_\\-\\s]/', '', trim($payload['folder']));
        if (!$folder) $folder = 'Uploaded_Album';
        $targetDir = $baseDir . DIRECTORY_SEPARATOR . $folder;
        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }

        foreach ($payload['files'] as $fItem) {
            $fname = basename($fItem['name']);
            $ext = strtolower(pathinfo($fname, PATHINFO_EXTENSION));
            if (!in_array($ext, $validExts)) continue;

            $dataUrl = $fItem['dataUrl'];
            if (strpos($dataUrl, ',') !== false) {
                $parts = explode(',', $dataUrl, 2);
                $binary = base64_decode($parts[1]);
                if ($binary !== false) {
                    file_put_contents($targetDir . DIRECTORY_SEPARATOR . $fname, $binary);
                    $uploadedFiles[] = [
                        "filename" => $fname,
                        "url" => $baseUrl . "/" . rawurlencode($folder) . "/" . rawurlencode($fname)
                    ];
                }
            }
        }

        echo json_encode(["ok" => true, "folder" => $folder, "uploaded" => $uploadedFiles]);
        exit;
    }

    http_response_code(400);
    echo json_encode(["ok" => false, "error" => "No valid files provided for upload"]);
    exit;
}

// Default action: list all folders and image files
header("Content-Type: application/json");
$foldersList = [];
$entries = scandir($baseDir);

foreach ($entries as $entry) {
    if (in_array($entry, $ignoredDirs)) continue;
    $fullDir = $baseDir . DIRECTORY_SEPARATOR . $entry;
    if (is_dir($fullDir)) {
        $subFiles = scandir($fullDir);
        $images = [];
        foreach ($subFiles as $sf) {
            if ($sf === '.' || $sf === '..' || strpos($sf, '.') === 0) continue;
            $ext = strtolower(pathinfo($sf, PATHINFO_EXTENSION));
            if (in_array($ext, $validExts)) {
                $images[] = $sf;
            }
        }
        natcasesort($images);
        $images = array_values($images);
        if (count($images) > 0) {
            $foldersList[] = [
                "folder" => $entry,
                "imageCount" => count($images),
                "images" => $images
            ];
        }
    }
}

echo json_encode([
    "ok" => true,
    "baseUrl" => $baseUrl,
    "folderCount" => count($foldersList),
    "folders" => $foldersList
], JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
`;

// Resilient image component with automatic multi-source fallback (Subdomain -> Local -> Album Cover -> Styled Fallback)
function SmartGalleryImage({ srcCandidates, alt, className }) {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [allFailed, setAllFailed] = useState(false);

  const validCandidates = useMemo(() => {
    return Array.from(new Set((srcCandidates || []).filter(Boolean)));
  }, [srcCandidates]);

  useEffect(() => {
    setCandidateIdx(0);
    setAllFailed(false);
  }, [validCandidates]);

  if (allFailed || validCandidates.length === 0) {
    return (
      <div className={`bg-slate-950 flex flex-col items-center justify-center p-4 text-center select-none ${className || ""}`}>
        <ImageIcon className="w-8 h-8 text-cyan-500/60 mb-2" />
        <span className="text-[11px] font-medium text-slate-300 line-clamp-2 max-w-[180px]">{alt || "Laserhuis Image"}</span>
        <span className="text-[9px] font-mono text-slate-500 mt-1">Laserhuis.com</span>
      </div>
    );
  }

  const currentSrc = validCandidates[candidateIdx];

  return (
    <img
      src={currentSrc}
      alt={alt || "Laserhuis engraving image"}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (candidateIdx + 1 < validCandidates.length) {
          setCandidateIdx((prev) => prev + 1);
        } else {
          setAllFailed(true);
        }
      }}
    />
  );
}

export default function Gallery() {
  const { t } = useLanguage();

  // Purge legacy localStorage keys that held stale "Pattern" entries
  useEffect(() => {
    try {
      localStorage.removeItem("laserhuis_gallery_albums");
      localStorage.removeItem("laserhuis_gallery_albums_v2");
      localStorage.removeItem("laserhuis_gallery_albums_v3");
    } catch {
      /* ignore */
    }
  }, []);

  const [subdomainConfig, setSubdomainConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SUBDOMAIN_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.subdomainUrl) return parsed;
      }
    } catch {
      /* ignore */
    }
    return {
      subdomainUrl: DEFAULT_SUBDOMAIN_URL,
      useSubdomain: false,
      lastSyncedAt: ""
    };
  });

  const [subdomainInput, setSubdomainInput] = useState(subdomainConfig.subdomainUrl || DEFAULT_SUBDOMAIN_URL);
  const [isSyncingSubdomain, setIsSyncingSubdomain] = useState(false);
  const [showSubdomainGuide, setShowSubdomainGuide] = useState(false);

  const [albums, setAlbums] = useState(() => {
    return Array.isArray(galleryDataIndex) && galleryDataIndex.length > 0 ? galleryDataIndex : [];
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [activeAlbumId, setActiveAlbumId] = useState(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderCategory, setNewFolderCategory] = useState("Nature & Wildlife");
  const [newFolderDesc, setNewFolderDesc] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [lightboxImg, setLightboxImg] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const albumFolderInputRef = useRef(null);

  const activeAlbum = useMemo(() => {
    if (!activeAlbumId) return null;
    return albums.find((a) => a.id === activeAlbumId) || null;
  }, [albums, activeAlbumId]);

  // Listen to Firebase Auth state (Owner restricted to joeri.joos@gmail.com)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const email = user.email ? user.email.toLowerCase().trim() : "";
        if (email === "joeri.joos@gmail.com") {
          setIsAdmin(true);
          localStorage.setItem(STORAGE_ADMIN_KEY, "true");
        } else {
          await signOut(auth);
          setIsAdmin(false);
          localStorage.removeItem(STORAGE_ADMIN_KEY);
        }
      } else {
        setIsAdmin(false);
        localStorage.removeItem(STORAGE_ADMIN_KEY);
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener for gallery_config/settings
  useEffect(() => {
    const configDocRef = doc(db, "gallery_config", "settings");
    const unsub = onSnapshot(
      configDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const nextConfig = {
            subdomainUrl: (data.subdomainUrl || DEFAULT_SUBDOMAIN_URL).replace(/\/+$/, ""),
            useSubdomain: Boolean(data.useSubdomain),
            lastSyncedAt: data.lastSyncedAt || ""
          };
          setSubdomainConfig(nextConfig);
          setSubdomainInput(nextConfig.subdomainUrl);
          try {
            localStorage.setItem(STORAGE_SUBDOMAIN_KEY, JSON.stringify(nextConfig));
          } catch {
            /* ignore */
          }
        }
      },
      (err) => {
        // Non-fatal fallback if Firestore rules/network not ready
        console.warn("Firestore gallery_config snapshot warning:", err?.message);
      }
    );
    return () => unsub();
  }, []);

  // Real-time Firestore listener for gallery_albums collection (merges with baseline 43 albums)
  useEffect(() => {
    const colRef = collection(db, "gallery_albums");
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        if (snap.empty) return;
        const remoteMap = new Map();
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          if (data && data.id) {
            remoteMap.set(data.id, data);
          }
        });

        setAlbums(() => {
          const baseList = Array.isArray(galleryDataIndex) ? [...galleryDataIndex] : [];
          const merged = [];
          const seenIds = new Set();

          // First include any newly created custom albums from Firestore
          for (const [id, remoteAlb] of remoteMap.entries()) {
            const existsInBase = baseList.some((b) => b.id === id);
            if (!existsInBase && !remoteAlb.deleted) {
              merged.push(remoteAlb);
              seenIds.add(id);
            }
          }

          // Merge baseline 43 albums with Firestore overrides
          for (const baseAlb of baseList) {
            const remoteOverride = remoteMap.get(baseAlb.id);
            if (remoteOverride) {
              if (remoteOverride.deleted) continue;
              merged.push({
                ...baseAlb,
                ...remoteOverride,
                localCover: baseAlb.localCover || remoteOverride.localCover || baseAlb.cover,
                images:
                  Array.isArray(remoteOverride.images) && remoteOverride.images.length > 0
                    ? remoteOverride.images.map((rImg, idx) => {
                        const baseImg = baseAlb.images?.[idx];
                        return {
                          ...baseImg,
                          ...rImg,
                          localUrl: rImg.localUrl || baseImg?.localUrl || baseAlb.localCover
                        };
                      })
                    : baseAlb.images
              });
            } else {
              merged.push(baseAlb);
            }
            seenIds.add(baseAlb.id);
          }

          return merged;
        });
      },
      (err) => {
        console.warn("Firestore gallery_albums snapshot warning:", err?.message);
      }
    );
    return () => unsub();
  }, []);

  // Build ordered candidate URLs for any album cover
  const getAlbumCoverCandidates = useCallback(
    (alb) => {
      const candidates = [];
      const cleanSub = (subdomainConfig.subdomainUrl || "").replace(/\/+$/, "");
      const firstImg = alb.images?.[0];

      if (subdomainConfig.useSubdomain && cleanSub && alb.folder && firstImg?.filename) {
        candidates.push(`${cleanSub}/${encodeURIComponent(alb.folder)}/${encodeURIComponent(firstImg.filename)}`);
      }
      if (alb.cover && (alb.cover.startsWith("http") || alb.cover.startsWith("data:"))) {
        candidates.push(alb.cover);
      }
      if (alb.localCover) {
        candidates.push(alb.localCover);
      }
      if (alb.cover) {
        candidates.push(alb.cover);
      }
      if (cleanSub && alb.folder && firstImg?.filename) {
        candidates.push(`${cleanSub}/${encodeURIComponent(alb.folder)}/${encodeURIComponent(firstImg.filename)}`);
      }
      return candidates;
    },
    [subdomainConfig]
  );

  // Build ordered candidate URLs for any individual image inside an album
  const getImageUrlCandidates = useCallback(
    (img, alb) => {
      const candidates = [];
      const cleanSub = (subdomainConfig.subdomainUrl || "").replace(/\/+$/, "");
      const folder = alb?.folder || "";
      const fname = img?.filename || img?.name || "";

      if (img?.url && (img.url.startsWith("data:") || img.url.startsWith("http"))) {
        candidates.push(img.url);
      }
      if (subdomainConfig.useSubdomain && cleanSub && folder && fname) {
        candidates.push(`${cleanSub}/${encodeURIComponent(folder)}/${encodeURIComponent(fname)}`);
      }
      if (img?.localAvailable && img?.localUrl) {
        candidates.push(img.localUrl);
      }
      if (cleanSub && folder && fname) {
        candidates.push(`${cleanSub}/${encodeURIComponent(folder)}/${encodeURIComponent(fname)}`);
      }
      if (img?.localUrl) {
        candidates.push(img.localUrl);
      }
      if (img?.url) {
        candidates.push(img.url);
      }
      if (alb?.localCover) {
        candidates.push(alb.localCover);
      }
      return candidates;
    },
    [subdomainConfig]
  );

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    albums.forEach((alb) => {
      if (alb.category) set.add(alb.category);
    });
    return Array.from(set);
  }, [albums]);

  const filteredAlbums = useMemo(() => {
    return albums.filter((alb) => {
      const matchesCat = selectedCategory === "All" || alb.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (alb.name && alb.name.toLowerCase().includes(q)) ||
        (alb.description && alb.description.toLowerCase().includes(q)) ||
        (alb.folder && alb.folder.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [albums, selectedCategory, searchQuery]);

  const totalImagesCount = useMemo(() => {
    return albums.reduce((acc, a) => acc + (a.imageCount || a.images?.length || 0), 0);
  }, [albums]);

  const handleAdminLogin = async () => {
    setIsAuthenticating(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const email = user?.email ? user.email.toLowerCase().trim() : "";

      if (email === "joeri.joos@gmail.com") {
        setIsAdmin(true);
        localStorage.setItem(STORAGE_ADMIN_KEY, "true");
        setShowAdminLogin(false);
        toast.success(`Welcome back, ${user.displayName || "Owner"} (${email})! Owner mode active.`);
      } else {
        await signOut(auth);
        setIsAdmin(false);
        localStorage.removeItem(STORAGE_ADMIN_KEY);
        toast.error(`Access Denied: ${email || "Account"} is not authorized. Restricted to joeri.joos@gmail.com.`);
      }
    } catch (error) {
      console.error("Firebase Authentication error:", error);
      const errCode = error?.code || "";
      if (errCode === "auth/popup-closed-by-user") {
        toast.info("Google Sign-In popup closed.");
      } else {
        toast.error(`Sign-In Error: ${error?.message || "Failed to authenticate"}`);
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await signOut(auth);
      setIsAdmin(false);
      localStorage.removeItem(STORAGE_ADMIN_KEY);
      toast.info("Logged out of Owner mode.");
    } catch {
      toast.error("Error signing out.");
    }
  };

  // Save an album document to Firestore so all visitors see changes globally
  const persistAlbumToFirestore = async (albumObj) => {
    if (!isAdmin || !albumObj?.id) return;
    const safeId = String(albumObj.id).replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
    const payload = {
      id: safeId,
      folder: String(albumObj.folder || albumObj.name || "Album").slice(0, 190),
      name: String(albumObj.name || "Gallery Album").slice(0, 190),
      rawName: String(albumObj.rawName || albumObj.folder || "").slice(0, 190),
      category: String(albumObj.category || "Community Showcase").slice(0, 95),
      recommendedLaser: String(albumObj.recommendedLaser || "Diode / CO2").slice(0, 110),
      description: String(albumObj.description || "Free laser engraving images.").slice(0, 950),
      cover: albumObj.cover && !albumObj.cover.startsWith("data:") ? String(albumObj.cover).slice(0, 2000) : null,
      localCover: albumObj.localCover ? String(albumObj.localCover).slice(0, 2000) : null,
      imageCount: Number(albumObj.images?.length || albumObj.imageCount || 0),
      localCount: Number(albumObj.localCount || 0),
      license: "100% Free for Personal & Commercial Use by Laserhuis.com",
      attribution:
        "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling.",
      // Avoid storing huge base64 data URLs inside Firestore (1MB doc limit)
      images: (albumObj.images || []).slice(0, 450).map((im, i) => ({
        id: String(im.id || `${safeId}-${i + 1}`),
        name: String(im.name || im.filename || `Image ${i + 1}`),
        filename: String(im.filename || `${im.name || `image_${i + 1}`}.png`),
        url: im.url && !im.url.startsWith("data:") ? String(im.url) : `/gallery/${encodeURIComponent(albumObj.folder)}/${encodeURIComponent(im.filename || "image.png")}`,
        localUrl: im.localUrl || albumObj.localCover || null,
        localAvailable: Boolean(im.localAvailable)
      })),
      deleted: Boolean(albumObj.deleted),
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "gallery_albums", safeId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `gallery_albums/${safeId}`);
    }
  };

  // Download the ready-made api.php script for the user's subdomain
  const handleDownloadPhpScript = () => {
    const blob = new Blob([SUBDOMAIN_PHP_BRIDGE_CODE], { type: "application/x-httpd-php;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "api.php";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("Downloaded api.php! Upload this file to the root (public_html) of your subdomain.");
  };

  // Save subdomain configuration & auto-sync folders from the subdomain
  const handleSyncFromSubdomain = async (e) => {
    if (e) e.preventDefault();
    const cleanUrl = subdomainInput.trim().replace(/\/+$/, "");
    if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
      toast.error("Please enter a valid subdomain URL starting with https:// (e.g. https://gallery.laserhuis.com)");
      return;
    }

    setIsSyncingSubdomain(true);
    try {
      // Save subdomain config first
      const nextCfg = {
        subdomainUrl: cleanUrl,
        useSubdomain: true,
        lastSyncedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || "joeri.joos@gmail.com"
      };
      setSubdomainConfig(nextCfg);
      localStorage.setItem(STORAGE_SUBDOMAIN_KEY, JSON.stringify(nextCfg));

      if (isAdmin) {
        try {
          await setDoc(doc(db, "gallery_config", "settings"), nextCfg);
        } catch (err) {
          console.warn("Could not save gallery_config to Firestore:", err);
        }
      }

      // Try calling our backend proxy to inspect the subdomain's api.php?action=list
      const resp = await fetch(`/api/gallery/sync-subdomain?url=${encodeURIComponent(cleanUrl)}`);
      if (!resp.ok) {
        toast.info(
          `Subdomain URL saved (${cleanUrl}). Once you upload api.php and your folders to ${cleanUrl}, click Sync again to auto-detect new folders.`
        );
        setIsSyncingSubdomain(false);
        return;
      }

      const data = await resp.json();
      const discoveredFolders = data.folders || [];
      if (!discoveredFolders.length) {
        toast.info(`Connected to ${cleanUrl}/api.php! No image folders detected yet — upload your folders and sync again.`);
        setIsSyncingSubdomain(false);
        return;
      }

      let totalDiscoveredImages = 0;
      const updatedAlbums = [...albums];

      for (const remoteFolder of discoveredFolders) {
        const folderName = remoteFolder.folder;
        const fileList = Array.isArray(remoteFolder.images) ? remoteFolder.images : [];
        totalDiscoveredImages += fileList.length;

        const idSlug = "alb-" + folderName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const existingIdx = updatedAlbums.findIndex(
          (a) => a.folder?.toLowerCase() === folderName.toLowerCase() || a.id === idSlug
        );

        const existingAlb = existingIdx !== -1 ? updatedAlbums[existingIdx] : null;
        const mappedImages = fileList.map((fname, idx) => {
          const prevImg = existingAlb?.images?.find((i) => i.filename === fname);
          return {
            id: `${folderName}-${idx + 1}`,
            name: fname.replace(/[_]/g, " ").replace(/[-]/g, " ").replace(/\.[^/.]+$/, "").trim(),
            filename: fname,
            url: `${cleanUrl}/${encodeURIComponent(folderName)}/${encodeURIComponent(fname)}`,
            localUrl: prevImg?.localUrl || existingAlb?.localCover || null,
            localAvailable: Boolean(prevImg?.localAvailable)
          };
        });

        const syncedAlbum = {
          id: existingAlb?.id || idSlug,
          folder: folderName,
          name: existingAlb?.name || folderName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          rawName: folderName,
          category: existingAlb?.category || "Community Showcase",
          recommendedLaser: existingAlb?.recommendedLaser || "Diode / CO2 254 DPI",
          description: existingAlb?.description || "High-resolution laser engraving and CNC craft images.",
          cover: mappedImages[0]?.url || existingAlb?.cover || null,
          localCover: existingAlb?.localCover || null,
          imageCount: mappedImages.length,
          localCount: existingAlb?.localCount || 0,
          license: "100% Free for Personal & Commercial Use by Laserhuis.com",
          attribution:
            "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling.",
          images: mappedImages
        };

        if (existingIdx !== -1) {
          updatedAlbums[existingIdx] = syncedAlbum;
        } else {
          updatedAlbums.unshift(syncedAlbum);
        }

        if (isAdmin) {
          await persistAlbumToFirestore(syncedAlbum);
        }
      }

      setAlbums(updatedAlbums);
      toast.success(
        `Synced ${discoveredFolders.length} folders (${totalDiscoveredImages} images) from ${cleanUrl}!`
      );
    } catch (err) {
      toast.error(`Sync notice: ${err?.message || "Could not reach subdomain api.php yet."}`);
    } finally {
      setIsSyncingSubdomain(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const folderSlug = newFolderName.trim().replace(/\s+/g, "_");
    const newAlbum = {
      id: "alb-" + folderSlug.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36),
      folder: folderSlug,
      name: newFolderName.trim(),
      category: newFolderCategory,
      recommendedLaser: "Universal Diode / CO2 / Fiber",
      description: newFolderDesc.trim() || "Custom Laserhuis gallery album.",
      cover: null,
      localCover: null,
      imageCount: 0,
      license: "100% Free for Personal & Commercial Use by Laserhuis.com",
      attribution:
        "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling.",
      images: []
    };

    setAlbums((prev) => [newAlbum, ...prev]);
    setNewFolderName("");
    setNewFolderDesc("");
    setCreatingFolder(false);
    await persistAlbumToFirestore(newAlbum);
    toast.success(`Folder '${newAlbum.name}' created!`);
  };

  // Upload files (either individual images or an entire directory via webkitdirectory) to Subdomain + Firestore
  const processFilesUpload = async (fileList, targetAlbumOverride = null) => {
    const validFiles = Array.from(fileList || []).filter((f) =>
      /\.(png|jpg|jpeg|webp|svg|gif)$/i.test(f.name)
    );
    if (!validFiles.length) {
      toast.error("No valid image files (.png, .jpg, .webp, .svg) found in selection.");
      return;
    }

    setUploading(true);
    setUploadProgressText(`Uploading ${validFiles.length} image(s)...`);

    try {
      // Group files by folder name if uploaded via directory picker
      const groupedByFolder = new Map();
      for (const file of validFiles) {
        let folderName = targetAlbumOverride?.folder || "";
        if (!folderName && file.webkitRelativePath) {
          const parts = file.webkitRelativePath.split("/").filter(Boolean);
          if (parts.length > 1) {
            folderName = parts[0];
          }
        }
        if (!folderName) {
          folderName = activeAlbum?.folder || "Custom_Uploads";
        }
        if (!groupedByFolder.has(folderName)) {
          groupedByFolder.set(folderName, []);
        }
        groupedByFolder.get(folderName).push(file);
      }

      const cleanSub = (subdomainConfig.subdomainUrl || DEFAULT_SUBDOMAIN_URL).replace(/\/+$/, "");

      for (const [folderName, folderFiles] of groupedByFolder.entries()) {
        let remoteUploadedMap = new Map();

        // 1. Attempt direct upload to subdomain's api.php?action=upload via FormData
        try {
          const formData = new FormData();
          formData.append("folder", folderName);
          folderFiles.forEach((f) => formData.append("files[]", f, f.name));

          const uploadResp = await fetch(`${cleanSub}/api.php?action=upload`, {
            method: "POST",
            body: formData
          });
          if (uploadResp.ok) {
            const upJson = await uploadResp.json();
            if (upJson && Array.isArray(upJson.uploaded)) {
              upJson.uploaded.forEach((u) => {
                remoteUploadedMap.set(u.filename, u.url);
              });
            }
          }
        } catch {
          // Subdomain api.php not reachable yet; continue with local/preview URLs
        }

        // 2. Read local object URLs for immediate preview in current session
        const newImageEntries = folderFiles.map((file, idx) => {
          const remoteUrl =
            remoteUploadedMap.get(file.name) ||
            `${cleanSub}/${encodeURIComponent(folderName)}/${encodeURIComponent(file.name)}`;
          const sessionPreviewUrl = URL.createObjectURL(file);

          return {
            id: `${folderName}-${Date.now()}-${idx + 1}`,
            name: file.name.replace(/[_]/g, " ").replace(/[-]/g, " ").replace(/\.[^/.]+$/, "").trim(),
            filename: file.name,
            url: remoteUploadedMap.has(file.name) ? remoteUrl : sessionPreviewUrl,
            localUrl: sessionPreviewUrl,
            localAvailable: true,
            subdomainPath: `/${encodeURIComponent(folderName)}/${encodeURIComponent(file.name)}`
          };
        });

        // 3. Merge into existing album or create a new album for the uploaded folder
        const idSlug = "alb-" + folderName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        let updatedTargetAlbum = null;

        setAlbums((prev) => {
          const existingIdx = prev.findIndex(
            (a) =>
              (targetAlbumOverride && a.id === targetAlbumOverride.id) ||
              a.folder?.toLowerCase() === folderName.toLowerCase() ||
              a.id === idSlug
          );

          if (existingIdx !== -1) {
            const existingAlb = prev[existingIdx];
            const existingFilenames = new Set(newImageEntries.map((i) => i.filename));
            const remainingOld = (existingAlb.images || []).filter((i) => !existingFilenames.has(i.filename));
            const combinedImages = [...newImageEntries, ...remainingOld];
            updatedTargetAlbum = {
              ...existingAlb,
              images: combinedImages,
              imageCount: combinedImages.length,
              cover: existingAlb.cover || newImageEntries[0]?.url || null
            };
            const clone = [...prev];
            clone[existingIdx] = updatedTargetAlbum;
            return clone;
          } else {
            updatedTargetAlbum = {
              id: idSlug,
              folder: folderName,
              name: folderName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
              rawName: folderName,
              category: newFolderCategory || "Community Showcase",
              recommendedLaser: "Universal Diode / CO2 / Fiber",
              description: `Uploaded folder (${newImageEntries.length} images).`,
              cover: newImageEntries[0]?.url || null,
              localCover: newImageEntries[0]?.localUrl || null,
              imageCount: newImageEntries.length,
              license: "100% Free for Personal & Commercial Use by Laserhuis.com",
              attribution:
                "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling.",
              images: newImageEntries
            };
            return [updatedTargetAlbum, ...prev];
          }
        });

        if (updatedTargetAlbum && isAdmin) {
          await persistAlbumToFirestore(updatedTargetAlbum);
        }
      }

      toast.success(`Processed ${validFiles.length} image(s) across ${groupedByFolder.size} folder(s)!`);
    } catch (err) {
      toast.error(`Upload error: ${err?.message || "Failed to process files"}`);
    } finally {
      setUploading(false);
      setUploadProgressText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (folderInputRef.current) folderInputRef.current.value = "";
      if (albumFolderInputRef.current) albumFolderInputRef.current.value = "";
    }
  };

  const setAsCover = async (e, img) => {
    e.stopPropagation();
    if (!activeAlbum) return;

    const candidates = getImageUrlCandidates(img, activeAlbum);
    const chosenCover = candidates[0] || img.url;
    const updatedAlbum = { ...activeAlbum, cover: chosenCover, localCover: chosenCover };

    setAlbums((prev) => prev.map((alb) => (alb.id === activeAlbum.id ? updatedAlbum : alb)));
    await persistAlbumToFirestore(updatedAlbum);
    toast.success("Set as main cover image for this album!");
  };

  const deleteImage = async (e, imgId) => {
    e.stopPropagation();
    if (!activeAlbum) return;

    const updatedImages = activeAlbum.images.filter((i) => i.id !== imgId);
    const newCover = updatedImages.length > 0 ? updatedImages[0].url : null;
    const updatedAlbum = {
      ...activeAlbum,
      images: updatedImages,
      cover: newCover,
      imageCount: updatedImages.length
    };

    setAlbums((prev) => prev.map((alb) => (alb.id === activeAlbum.id ? updatedAlbum : alb)));
    if (isAdmin) {
      await persistAlbumToFirestore(updatedAlbum);
    }
    toast.info("Image removed.");
  };

  const deleteAlbum = async (e, albumId) => {
    e.stopPropagation();
    const target = albums.find((a) => a.id === albumId);
    setAlbums((prev) => prev.filter((a) => a.id !== albumId));
    if (activeAlbumId === albumId) setActiveAlbumId(null);

    if (isAdmin && target) {
      await persistAlbumToFirestore({ ...target, deleted: true });
    }
    toast.info("Folder removed.");
  };

  // Verified binary image download (prevents HTML 404/SPA fallback from ever being saved as .png/.jpg)
  const downloadImage = async (img, albumContext = activeAlbum) => {
    const rawName = img.filename || img.name || "laserhuis_image.png";
    const cleanName = /\.(png|jpg|jpeg|webp|svg|gif)$/i.test(rawName)
      ? rawName
      : `${rawName.replace(/\.[^/.]+$/, "")}.png`;

    const candidates = getImageUrlCandidates(img, albumContext);
    const cleanSub = (subdomainConfig.subdomainUrl || "").replace(/\/+$/, "");
    if (cleanSub && albumContext?.folder && img.filename) {
      candidates.unshift(
        `${cleanSub}/api.php?action=download&folder=${encodeURIComponent(albumContext.folder)}&file=${encodeURIComponent(img.filename)}`
      );
    }

    toast.info(`Downloading ${cleanName}…`);

    for (const candidateUrl of Array.from(new Set(candidates.filter(Boolean)))) {
      try {
        // If external URL, try direct CORS fetch or our server binary proxy
        const fetchTarget =
          candidateUrl.startsWith("http") && !candidateUrl.includes(window.location.host)
            ? `/api/gallery/download-proxy?url=${encodeURIComponent(candidateUrl)}&filename=${encodeURIComponent(cleanName)}`
            : candidateUrl;

        const response = await fetch(fetchTarget);
        if (!response.ok) continue;

        const contentType = response.headers.get("content-type") || "";
        // Reject SPA HTML fallbacks so Windows Photo Viewer never gets an HTML file disguised as .png
        if (contentType.includes("text/html")) continue;

        const blob = await response.blob();
        if (blob.size < 100) continue;

        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = cleanName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        toast.success(`Downloaded ${cleanName}`);
        return;
      } catch {
        // Try next candidate
      }
    }

    toast.error("Could not download binary image file. Check subdomain connection.");
  };

  const downloadAlbumCollection = async (album) => {
    if (!album?.images?.length) return;
    toast.info(`Preparing download for '${album.name}' (${album.images.length} images)…`);
    const batch = album.images.slice(0, 25);
    for (let i = 0; i < batch.length; i++) {
      await downloadImage(batch[i], album);
      await new Promise((r) => setTimeout(r, 300));
    }
  };

  const openLightbox = (img, index) => {
    setLightboxImg(img);
    setLightboxIndex(index);
  };

  const nextLightbox = () => {
    if (!activeAlbum || !activeAlbum.images.length) return;
    const nextIdx = (lightboxIndex + 1) % activeAlbum.images.length;
    setLightboxIndex(nextIdx);
    setLightboxImg(activeAlbum.images[nextIdx]);
  };

  const prevLightbox = () => {
    if (!activeAlbum || !activeAlbum.images.length) return;
    const prevIdx = (lightboxIndex - 1 + activeAlbum.images.length) % activeAlbum.images.length;
    setLightboxIndex(prevIdx);
    setLightboxImg(activeAlbum.images[prevIdx]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ImageGallery",
          name: "Laserhuis Free Laser Engraving & CNC Gallery",
          description:
            "43 free categories of high-resolution laser engraving images, 3D grayscale reliefs, vector line art, and CNC craft images.",
          url: "https://www.laserhuis.com/gallery",
          creator: {
            "@type": "Organization",
            name: "Laserhuis",
            url: "https://www.laserhuis.com"
          }
        })}
      </script>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-2">
            <ImageIcon className="w-4 h-4 text-cyan-400" />
            <span>{t("gallery.eyebrow", "Free Maker Vault & CNC Repository")}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-slate-300">
              {albums.length} {t("gallery.albums_count", "albums")} · {totalImagesCount} {t("gallery.images_count", "images")}
            </span>
          </div>
          <h1 className="font-heading font-black text-4xl sm:text-5xl text-white tracking-tighter">
            {t("gallery.title", "Free Laser Engraving & CNC Gallery")}
          </h1>
          <p className="mt-2.5 text-slate-300 max-w-3xl text-sm sm:text-base leading-relaxed">
            {t(
              "gallery.subtitle",
              "Browse our comprehensive 43-album repository of high-resolution laser engraving artwork, 3D reliefs, vector line art, and CNC craft images. All files are 100% free for personal and commercial maker production."
            )}
          </p>
        </div>

        {/* Owner Login / Active Controls */}
        <div className="flex items-center gap-3 shrink-0">
          {isAdmin ? (
            <div className="flex items-center gap-2 bg-emerald-950/90 border border-emerald-500/50 px-4 py-2.5 rounded-xl text-xs font-mono text-emerald-300">
              <Unlock className="w-4 h-4 text-emerald-400" />
              <span>{t("gallery.admin_active", "Owner Mode Active")}</span>
              <button
                onClick={handleAdminLogout}
                className="ml-3 text-slate-400 hover:text-white underline text-[11px] whitespace-nowrap"
              >
                {t("gallery.log_out", "Log Out")}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAdminLogin(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-xs font-mono text-slate-300 hover:text-cyan-300 transition-all shadow-md whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" /> {t("gallery.owner_login", "Owner Login")}
            </button>
          )}
        </div>
      </div>

      {/* OWNER SUBDOMAIN STORAGE & SYNC CONSOLE (Visible when Owner joeri.joos@gmail.com is logged in) */}
      {isAdmin && (
        <div className="mb-8 p-5 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 mt-0.5">
                <Server className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-white text-base flex items-center gap-2">
                  {t("gallery.subdomain_title", "Subdomain Storage & Auto-Sync Console")}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {t(
                    "gallery.subdomain_desc",
                    "Host your 2+ GB image folders on a subdomain (e.g. https://gallery.laserhuis.com) and sync automatically without rebuilding Vercel."
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleDownloadPhpScript}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <FileCode className="w-4 h-4" />
                <span>{t("gallery.download_php", "Download api.php for Subdomain")}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSubdomainGuide((v) => !v)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-medium whitespace-nowrap"
              >
                {showSubdomainGuide ? "Hide Setup Steps" : "How to Connect Subdomain"}
              </button>
            </div>
          </div>

          {/* Subdomain URL Input & Auto-Sync Form */}
          <form onSubmit={handleSyncFromSubdomain} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-slate-800">
            <div className="relative flex-1">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={subdomainInput}
                onChange={(e) => setSubdomainInput(e.target.value)}
                placeholder="https://gallery.laserhuis.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={subdomainConfig.useSubdomain}
                onChange={async (e) => {
                  const checked = e.target.checked;
                  const next = {
                    ...subdomainConfig,
                    subdomainUrl: subdomainInput.trim().replace(/\/+$/, ""),
                    useSubdomain: checked
                  };
                  setSubdomainConfig(next);
                  localStorage.setItem(STORAGE_SUBDOMAIN_KEY, JSON.stringify(next));
                  try {
                    await setDoc(doc(db, "gallery_config", "settings"), next);
                  } catch {
                    /* ignore */
                  }
                }}
                className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-500"
              />
              <span>Load directly from Subdomain</span>
            </label>

            <button
              type="submit"
              disabled={isSyncingSubdomain}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-lg transition-all disabled:opacity-50 whitespace-nowrap"
            >
              {isSyncingSubdomain ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>{t("gallery.sync_btn", "Sync Folders from Subdomain")}</span>
            </button>
          </form>

          {showSubdomainGuide && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2 leading-relaxed">
              <p className="font-semibold text-cyan-300">3-Minute Subdomain Setup (Hostinger / cPanel):</p>
              <ol className="list-decimal list-inside space-y-1 text-slate-300">
                <li>
                  Create a subdomain such as <code className="text-cyan-400 font-mono">gallery.laserhuis.com</code> in your Hostinger panel.
                </li>
                <li>
                  Click <strong>Download api.php for Subdomain</strong> above and upload <code className="text-cyan-400 font-mono">api.php</code> into the root (<code className="font-mono">public_html</code>) of <code className="text-cyan-400 font-mono">gallery.laserhuis.com</code>.
                </li>
                <li>
                  Upload your 43 image folders via File Manager / FTP into that same folder — <strong>or</strong> use the <strong>Upload Folder</strong> button right below to push folders from your computer straight to your subdomain!
                </li>
                <li>
                  Click <strong>Sync Folders from Subdomain</strong> to automatically detect every folder and image and publish them live for all visitors via Firebase Firestore.
                </li>
              </ol>
            </div>
          )}
        </div>
      )}

      {/* Laserhuis Free Offer Banner */}
      <div className="mb-8 p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </span>
          <div>
            <h4 className="font-heading font-bold text-white text-sm sm:text-base">
              {t(
                "gallery.free_offer",
                "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling."
              )}
            </h4>
            <span className="text-xs font-mono text-emerald-400 mt-0.5 inline-block">
              ✓ {t("gallery.commercial_included", "Commercial License Included")}
            </span>
          </div>
        </div>
      </div>

      {/* ADMIN LOGIN MODAL */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md w-full relative shadow-2xl">
            <button
              onClick={() => setShowAdminLogin(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <span className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <ShieldAlert className="w-6 h-6" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-lg text-white">{t("gallery.owner_login", "Owner Login")}</h3>
                <p className="text-xs text-slate-400">Firebase Google Sign-In verification.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-rose-400 block mb-1">Owner Restricted Access</span>
                Only <span className="font-mono text-cyan-400">joeri.joos@gmail.com</span> can log in to upload folders, sync the subdomain, or edit images.
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleAdminLogin}
                  disabled={isAuthenticating}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-semibold text-sm transition-all shadow disabled:opacity-50"
                >
                  {isAuthenticating ? (
                    <Loader2 className="w-5 h-5 animate-spin text-slate-900" />
                  ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" width="24" height="24">
                      <g>
                        <path
                          d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.56h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.4C21.68,11.75 21.56,11.4 21.35,11.1z"
                          fill="#4285F4"
                        />
                        <path
                          d="M12,20.68c2.43,0 4.47,-0.8 5.96,-2.2l-3.3,-2.56c-0.9,0.6 -2.07,0.98 -3.66,0.98c-2.82,0 -5.2,-1.9 -6.05,-4.46H1.54v2.64C3.02,17.38 7.15,20.68 12,20.68z"
                          fill="#34A853"
                        />
                        <path
                          d="M5.95,12.44C5.7,11.72 5.57,10.95 5.57,10.16s0.13,-1.56 0.38,-2.28V5.24H1.54C0.7,6.92 0.22,8.48 0.22,10.16s0.48,3.24 1.32,4.92L5.95,12.44z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12,5.2c1.47,0 2.78,0.5 3.82,1.5l2.86,-2.86C16.94,2.2 14.67,1.24 12,1.24c-4.85,0 -8.98,3.3 -10.46,7.56l4.41,3.64C6.8,7.1 9.18,5.2 12,5.2z"
                          fill="#EA4335"
                        />
                      </g>
                    </svg>
                  )}
                  <span>Sign in with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAdminLogin(false)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: ALBUMS BROWSER */}
      {!activeAlbum ? (
        <>
          {/* SEARCH & CATEGORY FILTER BAR */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  "gallery.search_placeholder",
                  "Search 43 albums (e.g. hummingbird, capybara, stone, quote, viking)..."
                )}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all border ${
                    selectedCategory === cat
                      ? "bg-cyan-600 border-cyan-500 text-white"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                  }`}
                >
                  {cat === "All" ? t("gallery.all_albums", "All") : cat}
                </button>
              ))}
            </div>

            {isAdmin && (
              <div className="flex items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderUp className="w-4 h-4 text-cyan-400" />}
                  <span>{uploading ? uploadProgressText || "Uploading..." : t("gallery.upload_folder_btn", "Upload Folder")}</span>
                  <input
                    ref={folderInputRef}
                    type="file"
                    webkitdirectory="true"
                    directory="true"
                    multiple
                    hidden
                    onChange={(e) => processFilesUpload(e.target.files, null)}
                  />
                </label>

                <button
                  onClick={() => setCreatingFolder((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-lg shrink-0 whitespace-nowrap"
                >
                  <FolderPlus className="w-4 h-4" /> {t("gallery.new_folder", "New Folder")}
                </button>
              </div>
            )}
          </div>

          {/* New Folder Form */}
          {creatingFolder && isAdmin && (
            <form
              onSubmit={handleCreateFolder}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-8 space-y-3 max-w-xl shadow-2xl"
            >
              <h3 className="text-xs font-mono font-bold text-cyan-400">Create Custom Gallery Album</h3>
              <input
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Album Title (e.g. Marble Tile Engravings)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <div className="flex gap-2">
                <select
                  value={newFolderCategory}
                  onChange={(e) => setNewFolderCategory(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {categories
                    .filter((c) => c !== "All")
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
                <input
                  value={newFolderDesc}
                  onChange={(e) => setNewFolderDesc(e.target.value)}
                  placeholder="Short Description / Recommended Laser Settings"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500"
                />
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setCreatingFolder(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" /> Save Folder
                </button>
              </div>
            </form>
          )}

          {/* Album Grid */}
          {filteredAlbums.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/60 border border-slate-800 rounded-2xl">
              <Folder className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-300 font-heading font-bold text-lg">
                {t("gallery.no_matching", "No matching albums found")}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAlbums.map((alb) => {
                const count = alb.imageCount || alb.images?.length || 0;
                const coverCandidates = getAlbumCoverCandidates(alb);

                return (
                  <div
                    key={alb.id}
                    onClick={() => setActiveAlbumId(alb.id)}
                    className="group cursor-pointer bg-slate-900 border border-slate-800 hover:border-cyan-500/60 rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between"
                  >
                    <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden flex items-center justify-center">
                      <SmartGalleryImage
                        srcCandidates={coverCandidates}
                        alt={alb.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 mb-1">
                          <span className="truncate">{alb.category || "Craft"}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums text-slate-300 shrink-0">
                            {count} {count === 1 ? t("gallery.image_single", "image") : t("gallery.images_count", "images")}
                          </span>
                        </div>
                        <h3 className="font-heading font-bold text-base text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                          {alb.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{alb.description}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1 truncate">
                          <Zap className="w-3 h-3 text-amber-400 shrink-0" /> {alb.recommendedLaser || "Diode / CO2"}
                        </span>
                        {isAdmin && (
                          <button
                            onClick={(e) => deleteAlbum(e, alb.id)}
                            title="Delete album"
                            className="text-slate-500 hover:text-rose-400 p-1 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* VIEW 2: ALBUM DETAIL & IMAGES GRID */
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveAlbumId(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-xs font-semibold text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" /> {t("gallery.back_to_albums", "Back to All Albums")}
              </button>
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                  <span>{activeAlbum.category || "Laserhuis Album"}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-300 tabular-nums">
                    {activeAlbum.images.length} {t("gallery.images_count", "images")}
                  </span>
                </div>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white mt-0.5">{activeAlbum.name}</h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => downloadAlbumCollection(activeAlbum)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow transition-all whitespace-nowrap"
              >
                <Download className="w-4 h-4" /> {t("gallery.download_album", "Download Album Images")}
              </button>

              {isAdmin && (
                <>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer transition-all border border-slate-700 whitespace-nowrap">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 text-cyan-400" />}
                    <span>{t("gallery.upload_btn", "Upload Images")}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={(e) => processFilesUpload(e.target.files, activeAlbum)}
                    />
                  </label>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer transition-all border border-slate-700 whitespace-nowrap">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderUp className="w-4 h-4 text-emerald-400" />}
                    <span>{t("gallery.upload_folder_btn", "Upload Folder")}</span>
                    <input
                      ref={albumFolderInputRef}
                      type="file"
                      webkitdirectory="true"
                      directory="true"
                      multiple
                      hidden
                      onChange={(e) => processFilesUpload(e.target.files, activeAlbum)}
                    />
                  </label>
                </>
              )}
            </div>
          </div>

          <div className="mb-6 p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">{activeAlbum.description}</p>
              <p className="text-[11px] text-cyan-400 font-mono mt-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  {activeAlbum.attribution ||
                    "Freely offered for makers & CNC craft by Laserhuis.com — 100% Free for personal and commercial laser engraving & CNC milling."}
                </span>
              </p>
            </div>

            <div className="shrink-0 bg-slate-950 px-3.5 py-2 rounded-lg border border-slate-800 text-right">
              <span className="text-[10px] font-mono text-slate-400 block">
                {t("gallery.recommended_setup", "Recommended Setup")}
              </span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {activeAlbum.recommendedLaser || "Diode / CO2 254 DPI"}
              </span>
            </div>
          </div>

          {/* Image Grid */}
          {activeAlbum.images.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/60 border border-slate-800 rounded-2xl">
              <ImageIcon className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-300 font-heading font-bold text-lg">No images in this album yet</p>
              {isAdmin && <p className="text-slate-400 text-xs mt-1">Use Upload Images or Upload Folder above to add images.</p>}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {activeAlbum.images.map((img, idx) => {
                const imgCandidates = getImageUrlCandidates(img, activeAlbum);
                return (
                  <div
                    key={img.id || idx}
                    onClick={() => openLightbox(img, idx)}
                    className="group relative rounded-xl overflow-hidden border border-slate-800 hover:border-cyan-500/60 bg-slate-950 cursor-pointer transition-all duration-200 flex flex-col justify-between"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-950">
                      <SmartGalleryImage
                        srcCandidates={imgCandidates}
                        alt={img.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-between">
                        <div className="flex justify-end gap-1">
                          {isAdmin && (
                            <>
                              <button
                                onClick={(e) => setAsCover(e, img)}
                                title="Set as Main Cover"
                                className="p-1.5 rounded-md bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-amber-300"
                              >
                                <Star className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => deleteImage(e, img.id)}
                                title="Delete Image"
                                className="p-1.5 rounded-md bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openLightbox(img, idx);
                            }}
                            className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-[10px] font-semibold text-white whitespace-nowrap"
                          >
                            {t("gallery.inspect", "Inspect")}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadImage(img, activeAlbum);
                            }}
                            className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-semibold shadow whitespace-nowrap"
                          >
                            {t("gallery.download", "Download")}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 bg-slate-900 border-t border-slate-800">
                      <p className="text-[11px] font-semibold text-slate-200 truncate" title={img.filename || img.name}>
                        {img.name}
                      </p>
                      <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5">{img.filename || "Laserhuis Free"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* LIGHTBOX MODAL */}
      {lightboxImg && activeAlbum && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 px-6 border-b border-slate-800 bg-slate-950">
              <div>
                <p className="font-heading font-bold text-white text-base truncate max-w-md">{lightboxImg.name}</p>
                <p className="text-xs text-slate-400 font-mono tabular-nums">
                  {activeAlbum.name} · {lightboxIndex + 1} / {activeAlbum.images.length} · {lightboxImg.filename}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => downloadImage(lightboxImg, activeAlbum)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" /> {t("gallery.download", "Download")}
                </button>
                <button
                  onClick={() => setLightboxImg(null)}
                  className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 bg-slate-950 flex items-center justify-center p-4 min-h-[340px] overflow-hidden">
              <SmartGalleryImage
                srcCandidates={getImageUrlCandidates(lightboxImg, activeAlbum)}
                alt={lightboxImg.name}
                className="max-h-[65vh] w-auto object-contain rounded-lg shadow-2xl"
              />

              {activeAlbum.images.length > 1 && (
                <>
                  <button
                    onClick={prevLightbox}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 border border-slate-700/80 hover:bg-cyan-600 hover:text-white text-slate-300 transition-all shadow-lg"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextLightbox}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 border border-slate-700/80 hover:bg-cyan-600 hover:text-white text-slate-300 transition-all shadow-lg"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 px-6 bg-slate-900 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[11px] text-amber-300 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> {t("gallery.recommended_setup", "Recommended Setup")}:{" "}
                  {activeAlbum.recommendedLaser || "Diode / CO2 254 DPI"}
                </span>
                <span className="text-emerald-400 font-mono text-[11px]">
                  ✓ {t("gallery.commercial_included", "Commercial License Included")}
                </span>
              </div>
              <span className="font-mono text-[11px] text-cyan-400">Laserhuis.com Official Repository</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
