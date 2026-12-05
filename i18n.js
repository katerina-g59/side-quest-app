// ===== Jazyky: čeština a angličtina (slovník všech textů appky) =====
// Samostatný soubor: používá ho appka (index.html, hned v <head>) i testovací stránka
// (tests.html kontroluje, že každý klíč má obě verze). Musí ležet ve stejné složce.
//
// Jak to funguje:
// - Každý text, který uživatelka vidí, má krátký klíč a českou + anglickou verzi (TEXTS).
// - V kódu se text bere přes t("klíč"), s proměnnými t("main.progress", { done: 3, total: 10 }).
// - Texty přímo v HTML mají atribut data-i18n="klíč" (případně data-i18n-aria,
//   data-i18n-placeholder) a doplní je applyStaticTexts() v index.html.
// - PRAVIDLO: každý nový text musí mít obě verze (tests.html chybějící překlad ukáže jako ❌).
//
// Výběr jazyka:
// - Uložená volba z profilu (CZ / EN) má přednost.
// - Jinak podle jazyka telefonu/prohlížeče: čeština nebo slovenština → česky, cokoli jiného → anglicky.
// - Přepnutí jazyka znovu načte stránku (postup, deník, streak ani profil se nemění).
//
// I18N_ON: angličtina je zapnutá pro všechny (od prosince 2026). Kdyby bylo potřeba ji
// rychle vypnout, stačí dát false: appka bude zase jen česky a přepínač zmizí.

const I18N_ON = true;
const LANGS = ["cs", "en"];
const LANG_KEY = typeof storageKey === "function" ? storageKey("sideQuestLang") : "sideQuestLang";

// Jazyk telefonu/prohlížeče: cs nebo sk → "cs", jinak "en"
function detectLang() {
  try {
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    const first = String(list[0] || "").toLowerCase();
    return first.startsWith("cs") || first.startsWith("sk") ? "cs" : "en";
  } catch (e) {
    return "cs";
  }
}

function loadLang() {
  if (!I18N_ON) return "cs";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch (e) {}
  return detectLang();
}

function saveLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
}

let LANG = loadLang();
if (typeof document !== "undefined") document.documentElement.lang = LANG;

// Text podle klíče v aktuálním jazyce; {jméno} se nahradí hodnotou z params.
// Chybějící anglický text → česká verze (appka nikdy neukáže holý klíč).
function t(key, params, lang) {
  const use = lang || LANG;
  let text = TEXTS[use] && TEXTS[use][key];
  if (text === undefined) text = TEXTS.cs[key];
  if (text === undefined) return key;
  return params ? text.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m)) : text;
}

// ----- Data -----
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-11-16" → "16. 11." / "Nov 16"
function formatDayMonth(date, lang) {
  const [, month, day] = date.split("-").map(Number);
  return (lang || LANG) === "en" ? MONTHS_EN[month - 1] + " " + day : day + ". " + month + ".";
}

// "2026-11-06" → "6. 11. 2026" / "Nov 6, 2026"
function formatFullDate(date, lang) {
  const [year, month, day] = date.split("-").map(Number);
  return (lang || LANG) === "en" ? MONTHS_EN[month - 1] + " " + day + ", " + year : day + ". " + month + ". " + year;
}

// ----- Slovník -----
const TEXTS = {
  cs: {
    "app.title": "Side Quest Generátor",
    "app.subtitle": "Malé výzvy pro velký den. Vyber si úroveň a nech se překvapit.",
    "common.close": "Zavřít",

    "main.chooseLevel": "Vyber úroveň",
    "main.filters": "Filtry",
    "main.generate": "Dej mi side quest ✨",
    "main.placeholder": "Tvůj side quest se objeví tady.",
    "main.loading": "Načítám questy… ✨",
    "main.loadError": "Questy se teď nepodařilo načíst 😕 Zkontroluj připojení k internetu a klikni na „Dej mi side quest ✨“ – zkusím to znovu.",
    "main.progress": "Splněno {done}/{total}",
    "main.done": "Hotovo ✓",
    "main.doneCelebrate": "Splněno 🎉",
    "main.undo": "Zpět",
    "main.share": "Sdílet 📤",
    "main.author": "Quest od @{handle} 💌",
    "main.profile": "Můj profil",
    "main.resetConfirm": "Opravdu chceš smazat všechny splněné questy a začít znovu?",

    "level.easy": "Lehká",
    "level.medium": "Střední",
    "level.hard": "Těžká",
    "level.label": "{level} úroveň",
    "levelDone.easy": "🎉 Všechny lehké questy splněny! Rozjezd máš za sebou, zkus střední úroveň.",
    "levelDone.medium": "🌟 Střední úroveň pokořena! Jsi odvážnější, než si myslíš.",
    "levelDone.hard": "👑 Všechny těžké questy hotové! Oficiálně jsi the main character svého života.",

    "cat.odvaha": "Odvaha 💪",
    "cat.dobrodruzstvi": "Dobrodružství 🗺️",
    "cat.komunita": "Komunita 💬",
    "cat.metime": "Me time 💄",
    "cat.kreativita": "Kreativita 🎨",
    "cat.vzdelavani": "Vzdělávání 🎓",
    "budget.zdarma": "Zdarma 🆓",
    "budget.do500": "Do 500 Kč 💸",
    "budget.vicnez500": "Víc než 500 Kč 💰",

    "filters.title": "Filtry",
    "filters.category": "Kategorie",
    "filters.budget": "Budget",
    "filters.all": "Všechny",
    "filters.confirm": "Potvrdit filtry",
    "filters.reset": "Zrušit filtry",
    "filters.removeAria": "Zrušit filtr {name}",
    "filters.allDone": "Všechny questy pro filtry {names} máš v této úrovni splněné! 🎉 Zkus odebrat některý filtr.",
    "filters.none": "Pro filtry {names} tu v této úrovni zatím žádný quest není. Zkus odebrat některý filtr ✨",

    "journal.title": "Můj deník 📖",
    "journal.close": "Zavřít ✕",
    "journal.empty": "Tvůj deník je zatím prázdný. První side quest čeká! ✨",
    "journal.longest": "Nejdelší streak: {weeks} 🔥",
    "journal.loading": "Načítám questy… ✨ Za chvilku to zkus znovu.",
    "journal.error": "Deník se ukáže, až se načtou questy 😕 Zkontroluj připojení k internetu a zkus to znovu.",
    "journal.special": "🌟 Speciální questy · {n}",
    "journal.nothing": "Zatím tu nic není.",
    "journal.shareAria": "Sdílet quest: {text}",

    "special.pill": "🌟 Speciální quest",

    "daily.title": "🌟 Quest dne",
    "daily.pill": "🌟 Quest dne",
    "daily.pillShort": "🌟 Quest dne",
    "daily.intro": "Jeden společný quest pro všechny na dnešek.",
    "daily.preview": "Náhled pro {date}",
    "daily.already": "Tenhle už máš splněný ✓",
    "daily.error": "Quest dne se teď nepodařilo načíst 😕",
    "daily.loading": "Načítám Quest dne… ✨",

    "advent.title": "🎄 Adventní kalendář",
    "advent.pill": "🎄 Adventní kalendář",
    "advent.pillShort": "🎄 Advent",
    "advent.aria": "Adventní kalendář",
    "advent.progress": "Splněno {n}/24 okének",
    "advent.houseAria": "Domeček s 24 okénky",
    "advent.windowAria": "Okénko {n}",
    "advent.ariaLocked": ", otevře se {date}",
    "advent.ariaOpen": ", otevřené",
    "advent.ariaCanOpen": ", můžeš otevřít",
    "advent.ariaDone": ", splněno",
    "advent.locked": "Ještě chvilku… otevře se {date}",
    "advent.cardDay": "Okénko {n} · {date}",
    "advent.loading": "Načítám kalendář… ✨",
    "advent.loadError": "Kalendář se teď nepodařilo načíst 😕 Zkontroluj připojení a zkus to znovu.",
    "advent.windowError": "Tohle okénko se teď nepodařilo načíst 😕 Zkus to za chvilku znovu.",

    "streak.inRow": "{weeks} v řadě",
    "streak.none": "Zatím žádný streak. Stačí 1 quest za týden ✨",
    "streak.hint": "Tento týden ti ještě chybí quest 🔥",
    "streak.longest": "Nejdelší streak: {weeks}",
    "streak.badgeAria": "Streak: {weeks} v řadě{missing}. Otevřít profil",
    "streak.badgeAriaMissing": ", tento týden ti ještě chybí quest",
    "streak.m2": "🔥 2 týdny v řadě! Krásný začátek, jen tak dál.",
    "streak.m4": "🔥 Celý měsíc side questů! Z tohohle se stává zvyk.",
    "streak.m8": "🔥 8 týdnů v řadě! Můžeš na sebe být pyšná.",
    "streak.m12": "🔥 12 týdnů! Čtvrt roku malých dobrodružství 👑",

    "profile.title": "Můj profil",
    "profile.addPhoto": "Přidat fotku 📷",
    "profile.changePhoto": "Změnit fotku 📷",
    "profile.removePhoto": "Odebrat fotku",
    "profile.addPhotoAria": "Přidat fotku",
    "profile.changePhotoAria": "Změnit fotku",
    "profile.photoSaveError": "Fotku se nepodařilo uložit, po zavření appky zmizí.",
    "profile.hello": "Ahoj ✨",
    "profile.helloName": "Ahoj, {name} ✨",
    "profile.nameLabel": "Jak tě mám oslovovat?",
    "profile.namePlaceholder": "např. Káťo",
    "profile.streak": "Streak",
    "profile.stats": "Statistiky",
    "profile.total": "splněno celkem",
    "profile.daily": "questů dne",
    "profile.levelsLoading": "Statistiky po úrovních se ukážou, až se načtou questy.",
    "profile.colors": "Barvy",
    "profile.language": "Jazyk",
    "profile.journal": "Můj deník 📖",
    "profile.writeMe": "Napiš mi 💌",
    "profile.credit": "Vytvořeno v rámci 30hodinové challenge",
    "profile.statsNote": "Návštěvy počítám anonymně, bez cookies 🍪✖️",
    "profile.statsExcluded": "✓ Tohle zařízení se nepočítá",
    "profile.statsIncluded": "Tohle zařízení se zase počítá",
    "profile.reset": "Začít znovu",

    "photo.loading": "Načítám fotku…",
    "photo.error": "Tuhle fotku se nepodařilo načíst 😕 Zkus jinou.",
    "crop.title": "Uprav fotku",
    "crop.hint": "Posuň fotku prstem, přibliž dvěma prsty nebo posuvníkem",
    "crop.areaAria": "Výřez fotky. Šipky posouvají fotku, plus a mínus přibližují.",
    "crop.zoom": "Přiblížení",
    "crop.save": "Uložit",
    "crop.cancel": "Zrušit",

    "theme.vino": "Víno",
    "theme.levandule": "Levandule",
    "theme.salvej": "Šalvěj",
    "theme.noc": "Noc",
    "theme.vanoce": "Vánoce 🎄",

    "share.title": "Sdílet 📤",
    "share.previewAria": "Náhled obrázku do story",
    "share.addPhoto": "Přidej fotku ze svého questu 📷",
    "share.changePhoto": "Změnit fotku 📷",
    "share.noPhoto": "Bez fotky",
    "share.dragHint": "Kartičku můžeš posunout prstem ↕",
    "share.moveAria": "Posuň kartičku šipkami nahoru a dolů",
    "share.send": "Sdílet",
    "share.preparing": "Připravuju obrázek…",
    "share.cardOnly": "Stáhnout jen kartičku",
    "share.privacy": "Tvoje fotka nikam neodchází 🔒",
    "share.downloadedCopied": "Obrázek se stáhl, text je zkopírovaný ✓",
    "share.downloaded": "Obrázek se stáhl ✓",
    "share.copied": "Zkopírováno ✓",
    "share.cardDownloaded": "Kartička se stáhla ✓",
    "share.text": "Side quest splněný ✅ Vygeneruj si svůj: {url}",
    "share.cardFile": "side-quest-karticka.png",
    "share.imgDone": "✅ Splněno",
    "share.imgAdvent": "🎄 Okénko {n} · Splněno",
    "share.imgStreak": "🔥 {weeks} v řadě",
    "share.imgFooter": "Side Quest Generátor · @after_hours_project_",

    "feedback.title": "Napiš mi 💌",
    "feedback.what": "Co mi chceš napsat?",
    "feedback.bug": "Chyba 🐛",
    "feedback.feedback": "Zpětná vazba 📩",
    "feedback.quest": "Navrhnout quest ✨",
    "feedback.deviceNote": "K nahlášení chyby budou automaticky přiloženy informace o prohlížeči a zařízení (typ prohlížeče, velikost obrazovky, jazyk). Žádné osobní údaje. 🔒",
    "feedback.message": "Tvoje zpráva",
    "feedback.instagram": "Tvůj Instagram (nepovinné)",
    "feedback.igPlaceholder": "@tvuj_instagram",
    "feedback.consent": "Když tvůj quest přidám, můžu u něj uvést tvůj Instagram.",
    "feedback.send": "Odeslat 💌",
    "feedback.sending": "Odesílám… ✨",
    "feedback.wait": "Chvilku strpení ⏳ Další zprávu můžeš poslat za {s} s.",
    "feedback.error": "Zprávu se teď nepodařilo odeslat 😕 Zkontroluj připojení k internetu a zkus to znovu. Tvůj text tu zůstal.",
    "feedback.thanksCredit": "Děkuju moc, zpráva dorazila! 💌\nKdyž tvůj quest přidám, bude u něj tvůj Instagram. Tak sleduj appku, třeba ho brzy potkáš ✨",
    "feedback.thanksQuest": "Děkuju moc, zpráva dorazila! 💌\nKdyž tvůj quest přidám, objeví se v appce bez podpisu.",
    "feedback.thanksOther": "Děkuju moc, zpráva dorazila! 💌\nKaždá zpětná vazba mi pomáhá appku vylepšovat."
  },

  en: {
    "app.title": "Side Quest Generator",
    "app.subtitle": "Small challenges for a big day. Pick a level and let yourself be surprised.",
    "common.close": "Close",

    "main.chooseLevel": "Pick your level",
    "main.filters": "Filters",
    "main.generate": "Give me a side quest ✨",
    "main.placeholder": "Your side quest will pop up here.",
    "main.loading": "Loading your quests… ✨",
    "main.loadError": "Couldn't load the quests right now 😕 Check your internet connection and tap “Give me a side quest ✨”, I'll try again.",
    "main.progress": "Done {done}/{total}",
    "main.done": "Done ✓",
    "main.doneCelebrate": "Nailed it 🎉",
    "main.undo": "Undo",
    "main.share": "Share 📤",
    "main.author": "Quest by @{handle} 💌",
    "main.profile": "My profile",
    "main.resetConfirm": "Do you really want to delete all your completed quests and start over?",

    "level.easy": "Easy",
    "level.medium": "Medium",
    "level.hard": "Bold",
    "level.label": "{level} level",
    "levelDone.easy": "🎉 All easy quests done! You're warmed up, now try medium.",
    "levelDone.medium": "🌟 Medium level conquered! You're braver than you think.",
    "levelDone.hard": "👑 Every bold quest done! You're officially the main character of your life.",

    "cat.odvaha": "Courage 💪",
    "cat.dobrodruzstvi": "Adventure 🗺️",
    "cat.komunita": "Community 💬",
    "cat.metime": "Me time 💄",
    "cat.kreativita": "Creativity 🎨",
    "cat.vzdelavani": "Learning 🎓",
    "budget.zdarma": "Free 🆓",
    "budget.do500": "Low budget 💸",
    "budget.vicnez500": "Treat yourself 💰",

    "filters.title": "Filters",
    "filters.category": "Category",
    "filters.budget": "Budget",
    "filters.all": "All",
    "filters.confirm": "Apply filters",
    "filters.reset": "Clear filters",
    "filters.removeAria": "Remove filter {name}",
    "filters.allDone": "You've done every {names} quest in this level! 🎉 Try removing a filter.",
    "filters.none": "No {names} quests in this level yet. Try removing a filter ✨",

    "journal.title": "My journal 📖",
    "journal.close": "Close ✕",
    "journal.empty": "Your journal is still empty. Your first side quest is waiting! ✨",
    "journal.longest": "Longest streak: {weeks} 🔥",
    "journal.loading": "Loading your quests… ✨ Try again in a moment.",
    "journal.error": "Your journal will show up once the quests load 😕 Check your connection and try again.",
    "journal.special": "🌟 Special quests · {n}",
    "journal.nothing": "Nothing here yet.",
    "journal.shareAria": "Share quest: {text}",

    "special.pill": "🌟 Special quest",

    "daily.title": "🌟 Quest of the day",
    "daily.pill": "🌟 Quest of the day",
    "daily.pillShort": "🌟 Today",
    "daily.intro": "One shared quest for everyone, just for today.",
    "daily.preview": "Preview for {date}",
    "daily.already": "You've already done this one ✓",
    "daily.error": "Couldn't load the quest of the day 😕",
    "daily.loading": "Loading the quest of the day… ✨",

    "advent.title": "🎄 Advent calendar",
    "advent.pill": "🎄 Advent calendar",
    "advent.pillShort": "🎄 Advent",
    "advent.aria": "Advent calendar",
    "advent.progress": "{n}/24 windows done",
    "advent.houseAria": "A little house with 24 windows",
    "advent.windowAria": "Window {n}",
    "advent.ariaLocked": ", opens {date}",
    "advent.ariaOpen": ", open",
    "advent.ariaCanOpen": ", ready to open",
    "advent.ariaDone": ", done",
    "advent.locked": "Patience, babe… opens {date}",
    "advent.cardDay": "Window {n} · {date}",
    "advent.loading": "Loading the calendar… ✨",
    "advent.loadError": "Couldn't load the calendar right now 😕 Check your connection and try again.",
    "advent.windowError": "Couldn't load this window 😕 Try again in a moment.",

    "streak.inRow": "{weeks} in a row",
    "streak.none": "No streak yet. One quest a week is all it takes ✨",
    "streak.hint": "This week is still waiting for a quest 🔥",
    "streak.longest": "Longest streak: {weeks}",
    "streak.badgeAria": "Streak: {weeks} in a row{missing}. Open profile",
    "streak.badgeAriaMissing": ", this week still needs a quest",
    "streak.m2": "🔥 2 weeks in a row! Beautiful start, keep going.",
    "streak.m4": "🔥 A whole month of side quests! This is turning into a habit.",
    "streak.m8": "🔥 8 weeks in a row! Be proud of yourself.",
    "streak.m12": "🔥 12 weeks! Three months of little adventures 👑",

    "profile.title": "My profile",
    "profile.addPhoto": "Add a photo 📷",
    "profile.changePhoto": "Change photo 📷",
    "profile.removePhoto": "Remove photo",
    "profile.addPhotoAria": "Add a photo",
    "profile.changePhotoAria": "Change photo",
    "profile.photoSaveError": "Couldn't save the photo, it'll disappear when you close the app.",
    "profile.hello": "Hi ✨",
    "profile.helloName": "Hi, {name} ✨",
    "profile.nameLabel": "What should I call you?",
    "profile.namePlaceholder": "e.g. Kate",
    "profile.streak": "Streak",
    "profile.stats": "Stats",
    "profile.total": "done in total",
    "profile.daily": "quests of the day",
    "profile.levelsLoading": "Level stats will show up once the quests load.",
    "profile.colors": "Colours",
    "profile.language": "Language",
    "profile.journal": "My journal 📖",
    "profile.writeMe": "Write to me 💌",
    "profile.credit": "Made during a 30-hour challenge",
    "profile.statsNote": "I count visits anonymously, no cookies 🍪✖️",
    "profile.statsExcluded": "✓ This device isn't counted",
    "profile.statsIncluded": "This device is counted again",
    "profile.reset": "Start over",

    "photo.loading": "Loading your photo…",
    "photo.error": "Couldn't load this photo 😕 Try another one.",
    "crop.title": "Adjust your photo",
    "crop.hint": "Drag to move, pinch or use the slider to zoom",
    "crop.areaAria": "Photo crop. Arrow keys move the photo, plus and minus zoom.",
    "crop.zoom": "Zoom",
    "crop.save": "Save",
    "crop.cancel": "Cancel",

    "theme.vino": "Wine",
    "theme.levandule": "Lavender",
    "theme.salvej": "Sage",
    "theme.noc": "Night",
    "theme.vanoce": "Christmas 🎄",

    "share.title": "Share 📤",
    "share.previewAria": "Story image preview",
    "share.addPhoto": "Add a photo from your quest 📷",
    "share.changePhoto": "Change photo 📷",
    "share.noPhoto": "No photo",
    "share.dragHint": "Drag the card up or down ↕",
    "share.moveAria": "Move the card with the up and down arrow keys",
    "share.send": "Share",
    "share.preparing": "Getting your image ready…",
    "share.cardOnly": "Download just the card",
    "share.privacy": "Your photo never leaves your phone 🔒",
    "share.downloadedCopied": "Image downloaded, text copied ✓",
    "share.downloaded": "Image downloaded ✓",
    "share.copied": "Copied ✓",
    "share.cardDownloaded": "Card downloaded ✓",
    "share.text": "Side quest done ✅ Get your own: {url}",
    "share.cardFile": "side-quest-card.png",
    "share.imgDone": "✅ Done",
    "share.imgAdvent": "🎄 Window {n} · Done",
    "share.imgStreak": "🔥 {weeks} in a row",
    "share.imgFooter": "Side Quest Generator · @after_hours_project_",

    "feedback.title": "Write to me 💌",
    "feedback.what": "What would you like to tell me?",
    "feedback.bug": "Bug 🐛",
    "feedback.feedback": "Feedback 📩",
    "feedback.quest": "Suggest a quest ✨",
    "feedback.deviceNote": "Bug reports automatically include basic info about your browser and device (browser type, screen size, language). No personal data. 🔒",
    "feedback.message": "Your message",
    "feedback.instagram": "Your Instagram (optional)",
    "feedback.igPlaceholder": "@your_instagram",
    "feedback.consent": "If I add your quest, I can credit your Instagram on it.",
    "feedback.send": "Send 💌",
    "feedback.sending": "Sending… ✨",
    "feedback.wait": "Hang on a sec ⏳ You can send another message in {s} s.",
    "feedback.error": "Couldn't send your message right now 😕 Check your connection and try again. Your text is still here.",
    "feedback.thanksCredit": "Thank you so much, your message arrived! 💌\nIf I add your quest, your Instagram will be on it. Keep an eye on the app, you might bump into it soon ✨",
    "feedback.thanksQuest": "Thank you so much, your message arrived! 💌\nIf I add your quest, it'll show up in the app without a name.",
    "feedback.thanksOther": "Thank you so much, your message arrived! 💌\nEvery bit of feedback helps me make the app better."
  }
};
