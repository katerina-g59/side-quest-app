// ===== Adventní kalendář – pravidla (bez práce se stránkou) =====
// Samostatný soubor: používá ho appka (index.html) i testovací stránka (tests.html).
// Musí ležet ve stejné složce jako index.html.
//
// - Kalendář je k dispozici celý prosinec (1.–31. 12.), podle českého data.
// - Okénko N se odemkne N. 12. (okénka 1–24). Po 24. 12. jsou odemčená všechna,
//   splnit je jde do 31. 12.
// - Okénka jsou na domečku rozházená (pevné pořadí, stejné pro všechny), jako u
//   opravdového kalendáře.

// Pořadí okének na domečku: 6 řad po 4, čteno zleva doprava, shora dolů
const ADVENT_ORDER = [
  7, 18, 3, 22,
  12, 1, 15, 9,
  20, 5, 24, 11,
  2, 16, 8, 19,
  13, 23, 6, 10,
  17, 4, 21, 14
];

// Teplé světlo v otevřeném okénku: stejné ve všech barevných motivech
// (v CSS jako --advent-light / --advent-light-text; tests.html hlídá čitelnost)
const ADVENT_LIGHT = "#FFD98A";
const ADVENT_LIGHT_TEXT = "#35211F";

// "2026-12-13" → { year: 2026, month: 12, day: 13 }
function adventParts(date) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

// Je teď prosinec (1.–31. 12.)? Jen tehdy se kalendář ukazuje.
function isAdventSeason(date) {
  return adventParts(date).month === 12;
}

// Kolik okének je k danému dni odemčeno (0 mimo prosinec, v prosinci max. 24)
function adventUnlockedCount(date) {
  if (!isAdventSeason(date)) return 0;
  return Math.min(adventParts(date).day, 24);
}

// Je okénko N k danému dni odemčené?
function adventWindowUnlocked(n, date) {
  return n >= 1 && n <= 24 && n <= adventUnlockedCount(date);
}

// Dnešní okénko (1–24), nebo null (25.–31. 12. a mimo prosinec)
function adventTodayWindow(date) {
  if (!isAdventSeason(date)) return null;
  const day = adventParts(date).day;
  return day <= 24 ? day : null;
}

// Datum okénka N v daném roce, např. (13, 2026) → "2026-12-13"
function adventDateFor(n, year) {
  return year + "-12-" + String(n).padStart(2, "0");
}

// Zpráva u zamčeného okénka (text je ve slovníku i18n.js; bez něj česky)
function adventLockedText(n) {
  const date = "2000-12-" + String(n).padStart(2, "0");   // rok nehraje roli, jen den a měsíc
  if (typeof t === "function") return t("advent.locked", { date: formatDayMonth(date) });
  return "Ještě chvilku… otevře se " + n + ". 12.";
}
