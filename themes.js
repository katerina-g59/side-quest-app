// ===== Barevné motivy (Víno, Levandule, Šalvěj, Noc + sezónní Vánoce) =====
// Samostatný soubor: používá ho appka (index.html, hned v <head>, aby barvy neproblikly)
// i testovací stránka (tests.html, kontrola čitelnosti). Musí ležet ve stejné složce.
//
// Každý motiv má stejné "role" barev (názvy proměnných zůstaly z původních barev):
//   wine  = hlavní barva (tlačítka, nadpisy)   cream = pozadí
//   brown = text                                pink  = jemné plochy (karta, štítky)
//   field = pole formulářů
//   *Rgb  = stejné barvy jako "R, G, B" pro průhledné stíny a podklady
// Obrázek pro sdílení (Instagram story) má VŽDY vínové barvy značky, motiv ho nemění.

const THEMES = {
  vino: {
    name: "Víno",
    wine: "#772C3A", cream: "#F4E5A7", brown: "#35211F", pink: "#E8C5C3", field: "#FFFAF0",
    shadowRgb: "53, 33, 31", wineRgb: "119, 44, 58", pinkRgb: "232, 197, 195", backdrop: "rgba(53, 33, 31, 0.55)"
  },
  levandule: {
    name: "Levandule",
    wine: "#5B4A8B", cream: "#F3EEF8", brown: "#2A2238", pink: "#DCD3EE", field: "#FCFAFE",
    shadowRgb: "42, 34, 56", wineRgb: "91, 74, 139", pinkRgb: "220, 211, 238", backdrop: "rgba(42, 34, 56, 0.55)"
  },
  salvej: {
    name: "Šalvěj",
    wine: "#44604C", cream: "#EEF2E6", brown: "#23302A", pink: "#CFDCCB", field: "#FBFCF8",
    shadowRgb: "35, 48, 42", wineRgb: "68, 96, 76", pinkRgb: "207, 220, 203", backdrop: "rgba(35, 48, 42, 0.55)"
  },
  noc: {
    // Tmavý motiv: role se prohodí – tmavé pozadí, světlý text, žlutá hlavní barva.
    name: "Noc",
    wine: "#F2C94C", cream: "#1F1A24", brown: "#F1E7DA", pink: "#352B3A", field: "#2A2430",
    shadowRgb: "0, 0, 0", wineRgb: "242, 201, 76", pinkRgb: "53, 43, 58", backdrop: "rgba(0, 0, 0, 0.65)"
  },
  vanoce: {
    // Vánoční motiv „Jedlička": jen v sezóně 1. 12. – 6. 1. (viz isThemeAvailable).
    // Na hlavní obrazovce k němu patří světýlka a padající sníh.
    name: "Vánoce 🎄",
    season: "christmas",
    wine: "#1E5631", cream: "#FBF6EC", brown: "#1F2A24", pink: "#F3D6D3", field: "#FFFDF8",
    shadowRgb: "31, 42, 36", wineRgb: "30, 86, 49", pinkRgb: "243, 214, 211", backdrop: "rgba(31, 42, 36, 0.55)"
  }
};

// Na stagingu se motiv ukládá zvlášť (storageKey z env.js; tests.html env.js nenačítá)
const THEME_KEY = typeof storageKey === "function" ? storageKey("sideQuestTheme") : "sideQuestTheme";
// Motiv, který byl zvolený před Vánocemi (po sezóně se k němu appka sama vrátí)
const THEME_BEFORE_KEY = typeof storageKey === "function" ? storageKey("sideQuestThemeBefore") : "sideQuestThemeBefore";
const DEFAULT_THEME = "vino";

// ----- Vánoční sezóna -----
// "Dnešek" pro motivy: ?datum= z adresy (testování), jinak dnešní datum v Česku.
// (Stejná pravidla jako v index.html; tady samostatně, protože se to spouští hned v <head>.)
function themeToday() {
  try {
    const value = new URLSearchParams(location.search).get("datum");
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m, d] = value.split("-").map(Number);
      const check = new Date(Date.UTC(y, m - 1, d));
      if (check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d) return value;
    }
  } catch (e) {}
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
  } catch (e) {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
}

// Vánoční sezóna: 1. 12. – 6. 1. (včetně Tří králů)
function isChristmasSeason(date) {
  const [, month, day] = date.split("-").map(Number);
  return month === 12 || (month === 1 && day <= 6);
}

// Dá se motiv k danému dni vybrat? (sezónní jen v sezóně, ostatní vždy)
function isThemeAvailable(code, date) {
  const theme = THEMES[code];
  if (!theme) return false;
  return theme.season === "christmas" ? isChristmasSeason(date) : true;
}

// Uložený motiv (neznámý nebo žádný → Víno). Vánoční motiv po sezóně → zpátky na ten předchozí.
function loadThemeCode() {
  try {
    const code = localStorage.getItem(THEME_KEY);
    if (!THEMES[code]) return DEFAULT_THEME;
    if (isThemeAvailable(code, themeToday())) return code;
    const before = localStorage.getItem(THEME_BEFORE_KEY);
    const back = THEMES[before] && !THEMES[before].season ? before : DEFAULT_THEME;
    localStorage.setItem(THEME_KEY, back);
    return back;
  } catch (e) {
    return DEFAULT_THEME;
  }
}

function saveThemeCode(code) {
  try {
    // Při přepnutí na sezónní motiv si zapamatujeme ten dosavadní (běžný) motiv
    const current = localStorage.getItem(THEME_KEY);
    if (THEMES[code] && THEMES[code].season && THEMES[current] && !THEMES[current].season) {
      localStorage.setItem(THEME_BEFORE_KEY, current);
    }
    localStorage.setItem(THEME_KEY, code);
  } catch (e) {}
}

// Přepne barvy celé appky (proměnné v :root) a barvu lišty prohlížeče na telefonu
function applyTheme(code) {
  const theme = THEMES[code] || THEMES[DEFAULT_THEME];
  const style = document.documentElement.style;
  style.setProperty("--wine", theme.wine);
  style.setProperty("--cream", theme.cream);
  style.setProperty("--brown", theme.brown);
  style.setProperty("--pink", theme.pink);
  style.setProperty("--field", theme.field);
  style.setProperty("--shadow-rgb", theme.shadowRgb);
  style.setProperty("--wine-rgb", theme.wineRgb);
  style.setProperty("--pink-rgb", theme.pinkRgb);
  style.setProperty("--backdrop", theme.backdrop);
  document.documentElement.dataset.theme = THEMES[code] ? code : DEFAULT_THEME;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme.cream);
}

// ----- Čitelnost (kontrast podle WCAG, používá tests.html) -----
// Poměr kontrastu dvou barev "#RRGGBB": 1 (stejné) až 21 (černá na bílé).
// Běžný text potřebuje aspoň 4,5.
function relativeLuminance(hex) {
  const channel = i => {
    const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
}

function contrastRatio(a, b) {
  const la = relativeLuminance(a), lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Dvojice barev, které appka opravdu používá jako "text na pozadí"
const THEME_PAIRS = [
  ["brown", "cream", "text na pozadí"],
  ["wine", "cream", "hlavní barva (nadpisy, obrysová tlačítka) na pozadí"],
  ["cream", "wine", "text na hlavním tlačítku"],
  ["cream", "brown", "text na tlačítku „Dej mi side quest“"],
  ["brown", "pink", "text na kartě"],
  ["wine", "pink", "hlavní barva na kartě (úroveň, štítky)"],
  ["brown", "field", "text v políčku formuláře"]
];
