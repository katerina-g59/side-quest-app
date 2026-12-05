# Side Quest Generátor

## What the app does
A small web page that gives overwhelmed young women working in corporate a random
"side quest": a small, fun real-life challenge (e.g. "take a different route home").

- **Main screen (since the profile, Nov 2026)** has only, top to bottom:
  - the top row: „🌟 Quest dne" pill on the **left**; streak badge + avatar on the
    right (`.topbar-spacer` between them)
  - the title + subtitle, and the streak celebration pill (only briefly)
  - the levels + filter icon + filter tags
  - „Dej mi side quest ✨" and the card (nothing below it)

  Deník, „Začít znovu", „Napiš mi 💌", the Instagram link and the credit line are in
  the profile. The owner wants the main screen light; don't add things back there.
- **👤 „Můj profil" (phase 1, Nov 2026):**
  - **Avatar:** a 44 px wine circle at the top right (`#profile-open`), showing the
    first letter of the name (Playfair) or „★".
  - **Streak badge:** right next to it (`#streak-badge`): „🔥 3" when a quest is done
    this week, „⚠ 3" when the streak is alive but this week is empty, hidden at 0
    (`streakBadge()` in `streak.js`). Both open the profile.
  - **The sheet:** a `<dialog id="profile">`, full-screen on phones (≤ 600 px, slides
    up), a centred window on desktop; ✕ / Esc / tap outside. Top to bottom:
    1. A big circle + greeting „Ahoj, Káťo ✨" (or „Ahoj ✨"), and the field „Jak tě mám
       oslovovat?" (placeholder „např. Káťo"). It's saved while typing.
       - The owner chose this wording so people type the vocative themselves; the app
         doesn't decline names.
       - The name goes in localStorage key `sideQuestProfileName` (max 30, try/catch),
         shown only via `textContent`.
    2. Streak: „🔥 3 týdny v řadě" (or „Zatím žádný streak. Stačí 1 quest za týden ✨"),
       the hint „Tento týden ti ještě chybí quest 🔥", and „Nejdelší streak: X".
    3. Stats:
       - two pink tiles, „splněno celkem" (deník entries of known quests, incl.
         undated and special) and „questů dne"
       - the per-level line „Lehká 5/43 · Střední 0/31 · Těžká 0/31"
    4. „Můj deník 📖" (primary button; the deník opens over the profile).
    5. Quiet footer: „Napiš mi 💌" · @after_hours_project_, „Vytvořeno v rámci
       30hodinové challenge" (owner changed 90 → 30), „Návštěvy počítám anonymně, bez
       cookies 🍪✖️" (hidden 5-tap switch, see "Visit statistics"), and „Začít znovu"
       (keeps the name).
  - **„Questů dne" count** (`countDailyDone`): a deník entry counts if its id was the
    Quest dne on its own date (override first, else `automaticDailyQuest`).
    - Calculated, not stored.
    - All overrides are fetched once when the profile first opens (`fetchAllOverrides`);
      if that fails, there are no overrides.
  - `updateProgress()` refreshes the stats while the profile is open.
  - **Profile photo (phase 2, Nov 2026):**
    - **Choosing it:** tap the big circle (`#profile-photo-circle`) or the link
      „Přidat fotku 📷". This uses `<input type=file accept="image/*">`, so the phone
      offers gallery + camera.
    - **Once set:** the photo shows in both circles (an `<img>` over the letter). The
      links become „Změnit fotku 📷" + „Odebrat fotku", and removing it brings back the
      letter / ★.
    - **Crop screen (Dec 2026, replaced the fixed centre crop):** after choosing a photo,
      a popup „Uprav fotku" / „Adjust your photo" (`<dialog id="crop">`, Filtry style)
      shows the photo under a round mask (`.crop-mask`, a dark `box-shadow` outside the
      circle; fixed black/white because it sits on the photo).
      - Drag (finger / mouse) moves the photo; pinch with two fingers zooms around the
        fingers; the slider „Přiblížení" (`#crop-zoom`, 1×–3×) and the mouse wheel zoom
        too. Keyboard on the focused area: arrows move (Shift = more), + / − zoom.
      - The photo **always fills the circle**: `clampCrop()` never lets an edge inside,
        and 1× = the short side exactly fills it.
      - Smooth on old phones: only a CSS `transform` on one canvas, at most once per
        frame (`requestAnimationFrame`); `touch-action: none` + blocked `touchmove`.
      - „Uložit" draws exactly the chosen square to 256×256 (`cropToProfilePhoto`).
        „Zrušit" / ✕ / Esc / tap outside save nothing; the old photo stays.
      - The app keeps only the 256×256 result, so changing the crop later means picking
        the photo again.
    - **Processing:**
      - `makeCropSource(file)`: decoded via `<img>`, so iPhone EXIF rotation is applied,
        then drawn into a working canvas with the short side at most 1024 px
        (`CROP_WORK_SIDE`), so huge photos don't stay in memory
      - crop state `crop = { w, h, cx, cy, z }` (centre of the chosen square in the
        working copy + zoom); the square's side is `min(w, h) / z`
      - stored as JPEG 0.85 data URL in localStorage key `sideQuestProfilePhoto`
        (~20–30 kB for a real photo)
    - **Only our own JPEG is accepted:** `loadProfilePhoto` uses the stored value only
      if it starts with `data:image/jpeg;base64,`, so a tampered value is ignored.
    - **If it can't be saved** (quota / blocked): it's kept in memory
      (`profilePhotoMemory`) and shown until the app closes, with the note „Fotku se
      nepodařilo uložit, po zavření appky zmizí."
    - **An unreadable file:** „Tuhle fotku se nepodařilo načíst 😕 Zkus jinou." The old
      photo stays.
    - **Privacy (rule 4):**
      - the photo never leaves the browser: no upload, not on the share image, not in
        bug reports
      - it's per browser / device
    - „Začít znovu" keeps the photo and the name.
  - **Colour themes (phase 2, Nov 2026):** section „Barvy" in the profile (between
    Statistiky and Můj deník).
    - **The picker:** 4 round swatches (theme colour in the middle, background around)
      with names: **Víno** (default), **Levandule**, **Šalvěj** and **Noc** (dark, with
      **yellow** as the main colour; the owner rejected pink).
    - One tap switches the whole app straight away (no confirm). The chosen one gets a
      ring + ✓ and `aria-pressed`.
    - **How it works:** `themes.js` defines the palettes. `applyTheme(code)` sets the
      CSS variables on `<html>`, `data-theme`, and `<meta name="theme-color">` (the
      phone's browser bar).
    - It runs **in `<head>`** with the saved choice, so the page never flashes wine first.
    - **Storage:** the choice is saved in localStorage key `sideQuestTheme` (try/catch;
      unknown → Víno; if storage is blocked it still switches until the app closes).
      „Začít znovu" keeps it.
    - **The share image (Instagram story) always stays brand wine** (owner's decision);
      the canvas uses fixed colours, not the theme.
    - **Same icon:** the home-screen icon and manifest stay wine.
  - **🎄 Vánoce (seasonal theme, Dec 2026):** a 5th swatch „Vánoce 🎄" (palette
    „Jedlička": green `#1E5631`, background `#FBF6EC`, text `#1F2A24`, card `#F3D6D3`).
    - **Season:** offered only **1. 12. – 6. 1.** (Prague date, or `?datum=` when testing;
      `isChristmasSeason` / `isThemeAvailable` / `themeToday` in `themes.js`). Out of season
      the swatch is hidden (the picker's column count follows the visible swatches).
      It's never switched on automatically.
    - **After the season:** choosing Vánoce remembers the previous theme in localStorage
      `sideQuestThemeBefore`; from 7. 1. `loadThemeCode()` quietly switches back to it (and
      saves it). Unknown → Víno.
    - **Decorations (main screen only):** 18 twinkling Christmas lights along the top of
      the page (`#xmas-lights`, they scroll away with the page) and 16 snowflakes slowly
      falling behind the content (`#xmas-snow`, fixed, `pointer-events: none`; `.app` sits
      above with `z-index: 1`). Shown only via `[data-theme="vanoce"]`; popups cover them.
      Reduced motion: the lights glow without twinkling, the flakes stand still.
    - The share image stays wine. Statistics event `theme-vanoce` (automatic, from `THEMES`).
    - **Filming before the season:** the live site with `?datum=2026-12-05` shows the
      swatch; opening the app again without `?datum=` (before 1. 12.) goes back to the
      previous theme.
    - Next year it comes back by itself (the dates repeat every year).
- **„🌟 Quest dne" (Nov 2026):** one shared quest for everyone per day.
  - **Placement (owner's choice):** a compact 44 px outline pill „🌟 Quest dne"
    (`.daily-open`) at the **top left** of the main screen, on the same row as the
    avatar ("the profile level").
    - It fits on a 320 px phone even with „🌟 Quest dne ✓" + „🔥 12".
    - History: first a big wine card at the top (rejected as heavy), then a pill under
      the card next to „Můj deník 📖", then alone under the card, then moved up here
      (Nov 2026). It becomes „🌟 Quest dne ✓" when
    today's is done. The owner rejected a big wine card at the top: the app felt heavy
    and samey. Keep it subtle.
  - Tapping the pill opens a popup (`<dialog id="daily">`, Filtry style: ✕, tap
    outside, Esc). It shows „Jeden společný quest pro všechny na dnešek." and a pink
    card like the main one.
  - The popup card:
    - shows labels for level (or „🌟 Speciální quest"), category and budget
    - ignores filters
    - if quests can't load, shows „Quest dne se teď nepodařilo načíst 😕" and the rest
      of the app works
  - „Hotovo ✓" works like on the normal card (deník with date, level progress).
    Afterwards it shows „Splněno 🎉" + „Sdílet 📤" + „Zpět" (`dailyJustDone`).
  - If it was completed earlier (or after a reload): „Tenhle už máš splněný ✓" +
    „Sdílet 📤". `updateProgress()` calls `renderDaily()`, so completing/undoing it on
    the normal card, or „Začít znovu", updates this card too.
  - **Date:** Czech date via `Intl` `timeZone: "Europe/Prague"` (`pragueDate()`); it
    changes at midnight, checked every minute and when the app comes back to the screen.
  - **Testing only:** `?datum=2026-11-27` in the address shows that day's Quest dne
    (special days included) with „Náhled pro 27. 11. 2026". An invalid date is ignored.
    „Hotovo" in a preview still saves the real date.
  - **How it's chosen** (`refreshDaily()`):
    1. A special day in `daily_quest_overrides` for that date wins (any quest, any
       level/budget, normal or special-only). If that table can't be read, the
       automatic one is used.
    2. Otherwise `automaticDailyQuest(date)`, a "shuffled deck in rounds".
  - **The automatic deck:**
    - Pool: easy + medium, budget zdarma / do500, not special-only (66 quests in Nov 2026).
    - Rounds start at `DAILY_START = "2026-11-01"` (**never change it**, or every day's
      Quest dne changes).
    - Each round uses only quests with `added_on` **before** the round's first day, in
      an order shuffled by `hash32(round + ":" + id)` (FNV-1a, the same on every device),
      one per day, no repeats. A round lasts as many days as it has quests.
    - Quests from the second half of the previous round are moved to the end of the
      next round, so a quest comes back after at least ~a month (34 days in a 3-year
      test) and never two days in a row.
  - **Trade-off the owner chose:**
    - Adding a quest never changes today or the rest of the round; it joins the next
      round.
    - Removing a quest (or making it no longer eligible) shifts the current round:
      today's Quest dne changed in 20 of 66 test cases (~30 %).
    - Making an old quest newly eligible (e.g. budget vicnez500 → do500) works like
      adding it *now*, so also set its `added_on` to today, and it waits for the next
      round.
  - **Special-only quests** (`special_only = true`, kept in `SPECIAL_QUESTS`, not in
    `QUESTS`): shown only as the Quest dne on their special day.
    - Not counted in „Splněno X/Y", never picked by „Dej mi side quest ✨", filters or
      the automatic deck.
    - Completed ones get their own deník section „🌟 Speciální questy · N" (only shown
      when there's at least one).
    - On the share image their pill says „🌟 Speciální quest".
- **🎄 Advent calendar (Dec 2026):** in December the top-left pill becomes
  „🎄 Adventní kalendář" (on screens ≤ 380 px „🎄 Advent", with ✓ when today's window
  is done). It opens the calendar instead of the Quest dne popup.
  - **Quest dne in December:** 1.–24. 12. today's window *is* the Quest dne. **25.–31. 12.
    the Quest dne takes a break** (owner's choice), the pill stays the calendar so missed
    windows can be done until 31. 12., and the Quest dne is back on 1. 1.
    `countDailyDone` ignores December days without an override.
  - **Data:**
    - 24 quests with `special_only = true`: easy-045–063, medium-056–060
      (`supabase/add-advent-2026.sql`).
    - 24 rows in `daily_quest_overrides` for 2026-12-01 … 2026-12-24.
    - The calendar reads those overrides (`loadAdventMap(year)`), so window N = the
      override on N. 12. No new table or column; RLS stays read-only.
  - **The view:** a `<dialog id="advent">`, full-screen on phones like the profile.
    - One town house: chimney with smoke, a roof with snow, 24 windows in a 4×6 grid in
      the fixed shuffled order `ADVENT_ORDER`, and a door with 🎄.
    - The house width follows the screen height
      (`min(330px, 100%, (100svh − 240px) · 0.6)`), so it fits without scrolling. Tested
      at 390×844, 375×667 and 320×568.
    - At the top: „Splněno X/24 okének" (Advent quests done, any date).
  - **Windows:**
    - **Locked** (dimmed): a tap gives a shake + „Ještě chvilku… otevře se N. 12."
    - **Today's:** twinkles.
    - **Unlocked:** a tap swings the shutters open (rotateY), and a warm light
      (`--advent-light #FFD98A`, the same in every theme) turns on.
    - **Opened** windows are remembered in localStorage `sideQuestAdventOpened`
      (`{"2026":[1,3]}`, `storageKey`-prefixed on staging).
    - **Completed:** ✓ in the corner.
  - **The quest card under the house:** „Okénko N · N. 12.", labels, Hotovo ✓ /
    Splněno 🎉 / Zpět / Sdílet 📤.
    - It works like the Quest dne (deník with the real date, streak, celebrations,
      profile stats).
    - Advent quests land in the deník's „🌟 Speciální questy" and stay there after
      December.
  - **Noc theme:** the shutters use `--pink` with `--wine` (yellow) numbers, because the
    yellow main colour would look like the lit windows.
  - **Reduced motion:** no swing, shake, twinkle or smoke.
  - **Dates:** `adventToday()` = Prague date or `?datum=`; unlock rules are in
    `advent.js`.
  - **Statistics:** `advent-opened`, `advent-window`, `advent-done`.
  - **Next year:** add new `daily_quest_overrides` rows for 2027-12-01 … 24. The Advent
    Sundays move (2027: 28. 11., 5., 12. and 19. 12.), so the "adventní neděle" quests need
    new days or texts.
- **🔥 Weekly streak (Nov 2026):** a gentle "weeks in a row" streak.
  - **Counting** (pure functions in `streak.js`):
    - A week runs Monday–Sunday. It counts if at least 1 quest (any) was completed in
      it, by the deník dates.
    - Undated (old) entries and future dates don't count.
    - The streak is **calculated, never stored**: `computeStreak(doneEntries, today)`.
  - **This week still empty:** the streak still counts up to last week, and the hint
    „Tento týden ti ještě chybí quest 🔥" shows. It only drops to 0 after a whole week
    without a quest.
  - **"Today":** `streakToday()` = Prague date, or the `?datum=` date when testing.
  - **Main screen:** only the badge next to the avatar („🔥 3" / „⚠ 3", hidden at 0).
    The full text and hint are in the profile. (Until the profile it was a text line
    under the subtitle.)
  - **Deník:** „Nejdelší streak: X týdnů 🔥" at the top (hidden when 0).
  - **Plurals** (`weeksText`): 1 týden · 2–4 týdny · 0 and 5+ týdnů.
  - **Milestones 2, 4, 8, 12** (`streakMilestone`):
    - Right after a „Hotovo ✓" (main card or Quest dne) that reaches one, a kind
      message (`streakMessages`) shows on a pink pill under the subtitle
      (`#streak-toast`) for 6 s.
    - It disappears straight away if „Zpět" / „Začít znovu" drops the streak below
      the milestone.
    - Each milestone is celebrated **only once ever**. Shown ones are remembered in
      localStorage key `sideQuestStreakMilestones` (e.g. `[2,4]`, in try/catch); this is
      the owner's choice.
    - On page load, milestones the streak has already reached are marked silently (no
      surprise message).
    - „Začít znovu" clears the list.
  - **Share image:** when the streak is ≥ 2, the card's top line becomes
    „✅ Splněno · 16. 11. · 🔥 3 týdny v řadě" (the streak at share time; the font
    shrinks if the line is too long).
  - `updateProgress()` calls `renderStreak()`, so Hotovo / Zpět / Začít znovu update it.
- You pick a level (Lehká / Střední / Těžká) and click „Dej mi side quest ✨".
- **Filters:** a round icon button (sliders icon, inline SVG, wine on cream; label
  „Filtry" for screen readers) at the end of the Lehká / Střední / Těžká row opens a popup
  (a `<dialog>` like the deník; closes with the round ✕ in the corner, a tap outside, or
  Esc). The icon turns dusty pink while any filter is on. The owner chose this look and
  place (Nov 2026) instead of a text button.
  - Two sections, **multi-select** (Nov 2026): „Kategorie" („Všechny" + `CATEGORIES`) and
    „Budget" („Všechny" + `BUDGETS`). Both start on „Všechny".
    - Each option is an on/off switch; several can be on (e.g. Odvaha + Komunita).
    - Tapping „Všechny" turns the others off; tapping any other option turns „Všechny"
      off; turning off the last option brings back „Všechny".
    - Look: a selected option is a filled wine pill with cream text and „✓ "; an
      unselected one is a wine outline. Min 44 px tall. (`aria-pressed` for screen readers.)
  - **Nothing applies until confirmed.** Tapping an option only changes the selection
    inside the popup (`draftCategories` / `draftBudgets`); the main page doesn't change.
  - Two full-width buttons at the bottom, stacked: **„Potvrdit filtry"** (primary: wine
    with cream text) saves the selection, closes the popup and, only if something
    changed, updates tags/icon and clears the card. **„Zrušit filtry"** (secondary: dusty
    pink with wine text) removes all filters **right away**, in the popup and on the
    main screen (tags gone, icon not pink, card cleared if a filter was on); the popup
    stays open. Faded and inactive when there's nothing to cancel (nothing selected in
    the popup and nothing applied). The owner changed this (Nov 2026, during testing):
    users expect „Zrušit" to cancel the shown filters, and the separate „Potvrdit
    filtry" button already avoids accidental resets.
  - Closing without confirming (✕, tap outside, Esc) discards the unconfirmed selection;
    reopening shows the filters that are actually on.
  - On the main screen, every selected option shows as its own pink tag in a row under
    the levels, e.g. „Odvaha 💪 ✕" „Komunita 💬 ✕" (in list order; the row wraps onto more
    lines and is hidden when no filter is on). Tapping a tag removes only that option
    right away (no confirmation needed); removing the last one of a section brings that
    section back to „Všechny".
  - Any applied filter change clears the card, like switching level (this also ends „Zpět").
  - Filters are not remembered: the app always starts on „Všechny / Všechny".
  - The random pick uses level + category + budget: a quest matches if its category is
    ANY of the selected categories AND its budget is ANY of the selected budgets. If
    nothing uncompleted matches, a friendly message names the filters (e.g. „Odvaha 💪,
    Komunita 💬 · Zdarma 🆓") and suggests removing one. Two variants:
    "all matching quests done" / "no quest matches these filters in this level".
    A fully completed level still shows its celebration first.
  - Progress („Splněno X/Y"), the celebration and the deník ignore filters.
- The card shows the quest's category and budget as two small labels (e.g. „Odvaha 💪"
  „Zdarma 🆓"); an unknown code just has no label.
- **Quest author credit:** if a quest has `author_instagram`, a small cream tag
  „Quest od @handle 💌" appears under the quest text and opens
  `https://www.instagram.com/handle/` in a new tab (`rel="noopener noreferrer"`).
  Not shown in the deník.
  - **XSS protection (keep it):** the handle comes from a stranger, so `showAuthor()`
    checks it again against `IG_HANDLE` (`^[A-Za-z0-9._]{1,30}$`, same as the database
    rule). An invalid handle means no tag.
  - The text is set only with `textContent` (never `innerHTML`), and the link is built
    from the fixed prefix + `encodeURIComponent(handle)`, so no `javascript:` or other
    link is possible.
- „Hotovo ✓" marks the shown quest as completed. Completed quests are not offered again.
- „Zpět" next to it undoes that one completion. It stays available until you generate
  a new quest, switch level or reset (also under the celebration message, if it was
  the last quest of a level).
- **„Sdílet 📤" (Instagram-story image, Nov 2026):**
  - Where: on the card, next to „Zpět", visible exactly when „Zpět" is (a
    `MutationObserver` copies `undo`'s `hidden`; shares `lastDone`). In the deník, a
    button on every completed quest; the share popup opens on top of the deník.
  - Popup (Filtry style: ✕, tap outside, Esc), top to bottom:
    - live preview (`#share-stage`, 1080×1920 shown small) with a movable card (see
      "Moving the card" below), and under it the quiet hint „Kartičku můžeš posunout
      prstem ↕" / „Drag the card up or down ↕" (`share.dragHint`)
    - „Přidej fotku ze svého questu 📷" (`<input type=file accept="image/*">`, so the
      phone offers gallery + camera); with a photo: „Změnit fotku 📷" + link „Bez fotky"
    - „Sdílet" (primary)
    - „Stáhnout jen kartičku" (smaller secondary)
    - „Tvoje fotka nikam neodchází 🔒"
  - Image 1080×1920:
    - **Background:** the photo (cover, centre crop) or, without a photo, a wine
      gradient with faint hand-drawn cream stars (seeded random, so always the same).
    - **Photo handling:** it's decoded with an `<img>`, so the browser applies iPhone
      rotation (EXIF), then drawn straight into one 1080×1920 canvas, so huge photos
      don't stay in memory.
    - **Card:** semi-transparent wine (`rgba(119,44,58,0.86)`), radius 48, 72 px side
      margin. Contents:
      - „✅ Splněno · 16. 11." (no date for old undated quests)
      - the quest in cream Playfair Display 700: 72 px, shrinking by 4 down to 44 px to
        stay within 5 lines; wraps between words
      - pills for level + category
      - „Side Quest Generátor · @after_hours_project_" in Montserrat
    - **Card position:** kept out of Instagram's top 260 px and bottom 320 px.
    - **Moving the card (Dec 2026, replaced the Nahoře / Dole buttons):**
      - The preview has two layers: `#share-preview` (the background: photo / wine /
        Christmas lights, drawn once by `drawStoryBackground`) and `#share-card-layer`
        (only the card + its shadow, drawn by `drawCardLayer`).
      - Dragging (finger or mouse, pointer events, up / down only) moves the card layer
        with `transform` only, at most once per frame (`requestAnimationFrame`), so it's
        smooth on old phones. `touch-action: none` (+ `touchmove` preventDefault for old
        Safari) stops the page from scrolling.
      - The position is `shareCardY`, the card's top edge in 1080×1920 pixels, clamped by
        `cardYRange()` to 260 … 1600 − card height. Default (`defaultCardY`): the card's
        centre at 2/3 of the height (lower third), moved up only if the card is too tall.
        It resets every time the popup opens; adding a photo keeps it.
      - On release, `prepareStoryBlob()` builds the final JPEG with `composeStory()`
        (background + `drawCard` at `shareCardY`), so the image matches the preview
        exactly. „Sdílet" shows „Připravuju obrázek…" for that moment.
      - While dragging (and while the card has keyboard focus), two faint dashed lines
        show the safe zone (`.share-guide`, HTML only, never in the image).
      - Keyboard: the card layer is focusable (`role="slider"`, label `share.moveAria`
        „Posuň kartičku šipkami nahoru a dolů" / „Move the card with the up and down
        arrow keys"). ↑ / ↓ = 40 px, Shift = 160 px, PageUp / PageDown = 240 px,
        Home / End = top / bottom limit. The image is rebuilt 250 ms after the last key.
      - The card-only PNG („Stáhnout jen kartičku") doesn't depend on the position.
    - **🎄 Christmas version (Dec 2026)** for the 24 Advent calendar quests (from the
      calendar or the deník, also after December). `adventDayOf(quest)` finds the window
      number from `adventMap`, or from `overridesCache` (special days 1.–24. 12.).
      - Same wine card (no gold border, no snow: the owner found more "too much").
      - Top line „🎄 Okénko 5 · Splněno 5. 12.", pill „🎄 Adventní kalendář", and two small
        gold sparkles in the card's top-right corner (also on the card-only PNG).
      - Background: a string of 8 coloured lights across the top + 5 gold sparkles on the
        plain wine gradient (no cream stars). Over a photo: the lights + 2 smaller sparkles.
      - Other special quests keep „🌟 Speciální quest" and the normal look.
    - **Fonts:** waits for `document.fonts.load` (with the quest text, so Czech letters
      load too), max 3 s, then draws with fallback fonts.
  - **Both images are prepared in advance** after every change (`storyBlob` JPEG,
    `cardBlob` PNG). iPhones only allow `navigator.share` right after a tap; „Sdílet"
    says „Připravuju obrázek…" and is disabled until then.
  - „Sdílet":
    - If the device can share files: `navigator.share({ files, text })` with
      „Side quest splněný ✅ Vygeneruj si svůj: <live URL>" (Instagram ignores the text).
    - Otherwise: the JPEG downloads, the text is copied, and it shows „Zkopírováno ✓"
      (or „Obrázek se stáhl ✓" if copying isn't allowed).
  - „Stáhnout jen kartičku": the card only, **fully opaque** wine, on a transparent PNG.
    On a phone (`pointer: coarse` + can share files) it opens the share menu, because
    "Uložit obrázek" puts it in Photos; on a computer it's a normal download.
  - **Privacy (never break):** the photo is only read and drawn in the browser. No
    upload, no Supabase, no other server. On closing the popup (`close` event) the
    photo and images are dropped. A photo still loading when the popup closes is
    thrown away (`shareSession`).
- Switching to a different level clears the card. Clicking the already selected level
  does nothing.
- „Můj deník 📖" (in the profile) opens the quest journal: a window listing all
  completed quests by level, newest first, with the completion date (e.g. „6. 11. 2026").
  Quests completed before dates were saved have no date and come last. View only.
- Each level shows its progress, e.g. „Splněno 3/20". Progress is per level only, not
  per category.
- When a level is fully completed, a celebration message appears.
- „Začít znovu" (in the profile, with a confirmation box) clears all progress and the
  streak celebrations, but keeps the name.
- **„Napiš mi 💌"** (in the profile footer, next to the Instagram link) opens a popup in the
  Filtry style (✕, tap outside, Esc) for sending a message, saved to the Supabase table
  `feedback`:
  - Choose a type: „Chyba 🐛" (`chyba`), „Zpětná vazba 📩" (`zpetna_vazba`),
    „Navrhnout quest ✨" (`quest`). Nothing is chosen at the start.
  - „Tvoje zpráva": required, max 500 characters, counter „0/500". „Tvůj Instagram
    (nepovinné)": max 50, a leading „@" is removed.
  - „Odeslat 💌" is faded until a type and some text are filled in.
  - Only for „Navrhnout quest ✨" **with** an Instagram filled in: a checkbox
    „Když tvůj quest přidám, můžu u něj uvést tvůj Instagram." It's **unchecked by
    default**: the owner wanted it pre-ticked, but under GDPR a pre-ticked box isn't
    valid consent, so she chose unticked. Its value is sent as `consent_credit`
    (true/false); in all other cases the field isn't sent at all. It resets after
    sending.
  - Only for „Chyba 🐛": a note says basic browser/device info is attached (no personal
    data), and `device_info` gets the browser (user agent), screen/window size, language,
    whether it runs from the home screen, and whether it's a local file or the website.
  - Sent with `Prefer: return=minimal` (anon may not read the table, so asking for the
    saved row back would fail). 10 s timeout.
  - Success: a thank-you message (`feedbackThanksTexts`), and the form is cleared.
    „Navrhnout quest ✨" has two texts of its own, and neither promises to contact her
    (Nov 2026):
    - credit box ticked: „Když tvůj quest přidám, bude u něj tvůj Instagram…"
    - otherwise: „Když tvůj quest přidám, objeví se v appce bez podpisu." Failure: a friendly error,
    and the text stays in the form. Closing the popup also keeps the unsent text.
  - Spam protection: max 1 message per 30 s (time kept in localStorage key
    `sideQuestFeedbackSent`, in try/catch). This is only a check in the browser, not in
    the database.
- Quests are loaded from Supabase when the page opens (card shows „Načítám questy… ✨").
  If that fails (offline, Supabase down, 10 s timeout, empty answer), the card shows a
  friendly Czech message and clicking „Dej mi side quest ✨" tries again. The deník shows
  a short message instead of the list. Saved progress is never touched by this.

## Files
- `index.html` – the whole app: page structure (HTML), look (CSS) and behaviour (JavaScript).
  At the top of the script:
  - `SUPABASE_URL` / `SUPABASE_KEY` – the project URL and the public (publishable) key.
  - `CATEGORIES` maps a short code without diacritics to the display name:
    `odvaha` „Odvaha 💪", `dobrodruzstvi` „Dobrodružství 🗺️", `komunita` „Komunita 💬",
    `metime` „Me time 💄", `kreativita` „Kreativita 🎨", `vzdelavani` „Vzdělávání 🎓".
    The filter buttons are built from this list. The display names come from `i18n.js`
    (keys `cat.<code>`), so a new category needs a new line here **and** `cat.<code>` in
    both languages.
  - `BUDGETS` does the same for budget: `zdarma` „Zdarma 🆓", `do500` „Do 500 Kč 💸",
    `vicnez500` „Víc než 500 Kč 💰" (keys `budget.<code>`; English Free / Low budget /
    Treat yourself).
  - `loadQuests()` fetches the quests and sorts them into `QUESTS` =
    `{ easy: [...], medium: [...], hard: [...] }`, each
    `{ id, level, category, budget, text, author, addedOn, special }`
    (`text` is `text_en` when the app is in English and it's filled in, else the Czech `text`)
    (`author` = `author_instagram`, usually empty). Special-only quests go into
    `SPECIAL_QUESTS` instead, never into `QUESTS`.
  - Quest dne: `DAILY_START`, `DAILY_LEVELS`, `DAILY_BUDGETS`, `pragueDate()`,
    `automaticDailyQuest()`, `refreshDaily()`, `renderDaily()`.
  - Filter state: `currentCategories` / `currentBudgets`, lists of codes in
    `CATEGORIES` / `BUDGETS` order (empty list = Všechny); `matchesFilters(quest)` decides
    what can be picked, `toggleDraft()` holds the „Všechny" rules, `removeFilter()` is
    used by the tags.
- `streak.js` – the weekly streak calculation:
  - `streakWeekIndex`, `computeStreak`, `weeksText`, `streakBadge` („🔥 3" / „⚠ 3" /
    ""), `streakMilestone`, `STREAK_MILESTONES`
  - pure functions with no page access, loaded by `index.html` **and** `tests.html`
    with `<script src>`, so it must stay in the same folder
- `tests.html` – automated tests: open it in the browser, by double-clicking or at
  …/side-quest-app/tests.html.
  - It checks the streak calculation with made-up dates (3 weeks in a row, gap,
    New Year week, Sunday/Monday, empty current week, undated, longest, plurals,
    milestones, badge, future dates).
  - It also checks the **readability of every colour theme**: WCAG contrast ≥ 4.5 for
    each text/background pair in `THEME_PAIRS`, i.e.
    - text on background, main colour on background, and button text on the main colour
    - text on the „Dej mi side quest" button
    - text and main colour on the card
    - text in form fields
  - It also checks the **Advent rules**: the window order, unlocking on 30. 11. / 1.,
    12.–13., 24. and 25.–31. 12. / 2. 1., and the contrast of the number on the warm
    light.
  - It also checks the **languages** (section „Jazyky"): every key in `TEXTS` exists in
    both Czech and English, the `{placeholders}` match, every theme has a name in both,
    plus English plurals and dates. A missing translation shows as ❌.
  - It shows ✅/❌ plus „90 / 90 prošlo ✅" (incl. the Vánoce season dates and languages).
  - **After changing a theme colour, open `tests.html`.** In Šalvěj the green was
    darkened to `#44604C` because the first shade only reached 4.2 on the card.
  - **Open it after every change to the streak.** New cases go in as more `check(...)`
    lines.
- `advent.js` – the Advent calendar rules:
  - `ADVENT_ORDER`, `isAdventSeason`, `adventUnlockedCount`, `adventWindowUnlocked`,
    `adventTodayWindow`, `adventDateFor`, `adventLockedText`, `ADVENT_LIGHT(_TEXT)`
  - loaded in `<head>` of `index.html` and by `tests.html`; must stay in the same folder
- `themes.js` – the colour themes:
  - `THEMES`, `applyTheme`, `loadThemeCode` / `saveThemeCode`, plus `contrastRatio` and
    `THEME_PAIRS` for the tests
  - loaded in `<head>` of `index.html` and by `tests.html`, so it must stay in the same
    folder
- `env.js` – chooses staging or production (see "Staging"):
  - `SUPABASE_ENVS`, `APP_ENV`, `SUPABASE_URL`, `SUPABASE_KEY`, `storageKey()`
  - loaded first in `<head>`; must stay in the same folder
  - `index.html` no longer defines the Supabase address itself
- `i18n.js` – the dictionary of all app texts in Czech + English (see "Languages"):
  - `TEXTS`, `t()`, `LANG`, `I18N_ON`, `loadLang` / `saveLang`, `formatDayMonth`,
    `formatFullDate`
  - loaded in `<head>` right after `env.js` and by `tests.html`; must stay in the same
    folder
- `.gitignore` – keeps `supabase/staging-data.sql` off GitHub.
- `supabase/staging-schema.sql` / `supabase/staging-data.sql` – staging setup (see
  "Staging").
- `supabase/setup.sql` – one-time database setup (table, read-only security, the original
  96 quests). Pasted into Supabase → SQL Editor. Safe to re-run: it never overwrites quests.
- `supabase/functions/feedback-email/index.ts` – backup of the Edge Function that emails
  new feedback (the real one lives in the Supabase dashboard; no secrets in this file).
- `quests_old_backup.js` (renamed from `quests.js`) – **backup only, not loaded by the app** (state at the move to Supabase,
  Nov 2026). Changes to it do nothing in the app.
- `icon.png` – the app icon: a hand-drawn cream star on wine (512×512, made by the
  owner). Used everywhere: browser tab (`rel="icon"`), iPhone home screen
  (`apple-touch-icon`) and Android (from the manifest). The owner replaces it by
  saving a new file with the same name.
- `manifest.webmanifest` – app name, short name „Side Quests", icon, colors and
  `display: standalone`, so Android opens the home-screen app without an address bar
  (iOS does that by itself). Ignored when the app is opened from a file.

No frameworks, no build step, nothing to install. Supabase is called with a plain
`fetch` (no Supabase library).

## Supabase (where the quests live)
- Project URL: https://rrcclzjcbupgshdsskgm.supabase.co
- Table `public.quests`: `id` (text, primary key, must match `easy|medium|hard-000`),
  `level` (`easy` / `medium` / `hard`), `category` (a `CATEGORIES` code; may be empty or
  unknown – then no label, and it only appears under „Všechny"), `text`, `budget`.
- Each quest has exactly one category.
- `budget` is required (NOT NULL) and only allows 3 codes (constraint `quests_budget_check`):
  `zdarma` „Zdarma 🆓", `do500` „Do 500 Kč 💸", `vicnez500` „Víc než 500 Kč 💰".
  The display names live in `BUDGETS` in `index.html` (used by the Budget filter and
  the card label). The app selects `id, level, category, budget, text, text_en, author_instagram,
  added_on, special_only`, and reads `daily_quest_overrides` for the Quest dne.
- `author_instagram` (optional): the Instagram of the woman who suggested the quest,
  without @. Constraint `quests_author_instagram_check` allows only
  `^[A-Za-z0-9._]{1,30}$`. Added by `add-credit.sql`; reading rights unchanged.
- Nov 2026: 96 quests (easy 34 / medium 31 / hard 31). The owner deleted `medium-032`
  (a duplicate of `easy-022`), so that ID must never be used again. `fill-budget.sql`
  still lists it; re-running it is harmless (it just matches nothing).
- SQL files in `supabase/`, run once in the SQL Editor, in this order:
  `setup.sql` (table, security, first 96 quests) → `add-budget.sql` (budget column +
  allowed values) → `fill-budget.sql` (budgets by ID, then NOT NULL) →
  `add-feedback.sql` (feedback table, insert-only) → `add-credit.sql`
  (`quests.author_instagram`, `feedback.consent_credit`) → `add-daily-quest.sql`
  (`quests.added_on`, `quests.special_only`, table `daily_quest_overrides`; run
  20 Nov 2026) → `add-quest-english.sql` (`quests.text_en`) → `fill-quest-english.sql`
  (the English texts by ID; Dec 2026). All are safe to re-run.
- `text_en` (optional, max 500, not blank): the English text of the quest. Shown when the
  app is in English; if empty, English users see the Czech `text`. Readable by the
  public key like the rest of `quests` (nothing else changed in security).
- `added_on` (date, NOT NULL): when the quest was added. Existing quests have
  2026-01-01; the default for new rows is today's Czech date
  (`(now() at time zone 'Europe/Prague')::date`). It's used by the Quest dne deck.
- `special_only` (yes/no, default no): a quest that appears **only** as the Quest dne on
  its special day (Den matek, best friends day…). It still needs a normal ID, level,
  category and budget (same ID rules: next free number in its level), but it isn't
  counted in that level. Note: the public key can read these too, so a curious person
  could see future special quests in the API; that's fine.
- **Table `daily_quest_overrides` (special days):** `date` (primary key, one row per
  date) and `quest_id` (must exist in `quests`; `on delete cascade`, so deleting the
  quest removes its special day).
  - Security: RLS on, `anon` has **only** `GRANT SELECT`, plus one policy „Kdokoli může
    číst speciální dny" (`for select to anon using (true)`). Checked 20 Nov 2026:
    insert / update / delete get `401`.
- **Adding a special day (owner's steps):**
  1. *(Optional, for a special-only quest)* Table Editor → `quests` → Insert row: the
     next free `id` in a level (e.g. `easy-044`), `level`, `category`, `budget`, `text`,
     and tick **`special_only`** (true). `added_on` fills in by itself.
  2. Table Editor → `daily_quest_overrides` → Insert row: `date` (e.g. `2027-05-09`)
     and `quest_id` (e.g. `easy-044`, or any normal quest's ID). Save.
  3. Check it in the app with `?datum=2027-05-09` at the end of the address, e.g.
     https://katerina-g59.github.io/side-quest-app/?datum=2027-05-09
  - A special day doesn't shift the automatic deck: the next day continues normally.
  A new column the app asks for must exist **before** the app version using it is pushed
  (otherwise quest loading / sending fails).
- **Adding or fixing a quest:** Supabase → Table Editor → `quests` → Insert row (or edit
  the text). Fill in a budget too. Same ID rules as below. Feminine verb forms. Also fill
  in `text_en` (the English version, in the owner's friendly voice). The app picks it up on reload.
- **Adding a quest someone suggested (owner's manual approval steps):**
  1. Table Editor → `feedback`: find the row with `type = quest`, and note its
     `instagram` and `consent_credit`.
  2. Table Editor → `quests`: sort by `id` and find the highest number in the chosen
     level. The new quest gets the **next free number** (never reuse an ID; never
     `medium-032`).
  3. Insert row: `id`, `level`, `category`, `budget`, `text` (rewritten if needed,
     feminine verb forms) and `text_en` (the English version).
  4. Fill in `author_instagram` (without @) **only if** `consent_credit` is true **and**
     the owner has opened `instagram.com/<handle>` and checked the account exists.
     Otherwise leave it empty: the quest is added without a signature.
  5. Reload the app: the quest shows „Quest od @handle 💌".
- **Security (do not loosen):**
  - The project has "Automatically expose new tables" OFF and automatic RLS ON.
  - On `quests`: RLS is on, `anon` has **only** `GRANT SELECT`, and there is one policy
    „Kdokoli může číst questy" (`for select to anon using (true)`). No insert/update/delete
    grants or policies, for `anon` or `authenticated`.
  - The publishable key (`sb_publishable_…`) is public by design (it's in the code and on
    GitHub); the rules above are what protect the data. Checked Nov 2026: with this key,
    reading works, while insert, update, upsert and delete get `401 permission denied`.
  - **Never put the secret key (`sb_secret_…` / service_role) in the code or the repo.**
- A new table must get its grants and policies written explicitly in SQL (nothing is
  exposed automatically).

### Table `feedback` (messages from „Napiš mi 💌")
- Created by `supabase/add-feedback.sql` (run once in the SQL Editor; safe to re-run, it
  never deletes messages).
- Columns: `id` (uuid, automatic), `created_at` (automatic), `type` (only `chyba`,
  `zpetna_vazba`, `quest`), `message` (required, 1–500 characters, not only spaces),
  `instagram` (optional, max 50), `device_info` (optional, only allowed when
  `type = 'chyba'`, max 500), `consent_credit` (optional yes/no; "yes" only allowed
  when `type = 'quest'` and `instagram` is filled in, constraint
  `feedback_consent_credit_check`).
- **Security (do not loosen):** RLS on. `anon` has **only** `GRANT INSERT` on the five
  columns `type, message, instagram, device_info, consent_credit` (so `id` / `created_at`
  can't be faked),
  and one policy „Kdokoli může poslat zprávu" (`for insert to anon with check (true)`).
  No select/update/delete grants or policies for `anon` or `authenticated`: nobody can
  read the messages through the app or the public key.
- **Reading messages:** only the owner, in the Supabase dashboard → Table Editor →
  `feedback` (sort by `created_at`). Deleting old messages is done there too.

### Email for new feedback (Edge Function `feedback-email` + Resend)
- Flow: new row in `feedback` → **Database Webhook** (on INSERT into `public.feedback`) →
  Edge Function `feedback-email` → Resend → email to the owner. If the email fails, the
  row is still saved.
- Everything is set up in the **dashboard only** (the owner doesn't use the Supabase CLI).
  `supabase/functions/feedback-email/index.ts` is a **backup copy** of the code in the
  dashboard: after changing it, paste it into Edge Functions → the function → Code and
  Deploy.
- **Name vs. address:** the dashboard shows the name `feedback-email`, but the function's
  slug (its address, fixed at creation) is **`super-responder`**:
  `https://rrcclzjcbupgshdsskgm.supabase.co/functions/v1/super-responder`. The webhook
  points to it. Working since 15 Nov 2026; the first test email arrived fine.
- Email:
  - Subject by type: „🐛 Nová chyba v Side Quest appce", „📩 Nová zpětná vazba v Side
    Quest appce", „✨ Nový návrh questu v Side Quest appce".
  - Content: the type, the time (Czech time, e.g. „15. 11. 2026 21:04"), Instagram (as
    a link if it looks valid), for quest suggestions with Instagram „Souhlas s uvedením
    IG: ✅ ano / ❌ ne", the message, and the device info for bugs.
  - User text is HTML-escaped.
- **Secrets** (Supabase → Edge Functions → Secrets; set by the owner; **never** in the
  code, the repo or the chat):
  - `RESEND_API_KEY`
  - `WEBHOOK_SECRET` (a long random password)
  - `NOTIFY_EMAIL` (the owner's address; kept out of the public repo)
  - optional `FROM_EMAIL`; default `Side Quest <onboarding@resend.dev>`, which without
    a verified domain can only send to the Resend account's own email.
- **Protection:** "Verify JWT" is **off** for this function. Instead, every request must
  have the header `x-webhook-secret` equal to `WEBHOOK_SECRET` (compared in constant
  time), otherwise `401` and no email. Only POST; only `INSERT` on `feedback` sends
  anything.
- **Webhook settings:**
  - table `public.feedback`, event Insert
  - type "Supabase Edge Functions" → `super-responder` (shown as `feedback-email`), method POST
  - HTTP header `x-webhook-secret: <the same password>`
- **Production only:** the staging project has no webhook and no Edge Function, so
  staging messages send no email.
- **Logs:** Edge Functions → `feedback-email` → Logs / Invocations. Webhook calls:
  Database → Webhooks, or the `net._http_response` table.
- Limits: Resend free plan is about 100 emails/day. The 30 s spam limit is only in the
  app.

## Staging (test environment, Nov 2026)
- **Two Supabase projects with the same structure:**
  - **Production:** https://rrcclzjcbupgshdsskgm.supabase.co, used by real users.
  - **Staging:** project „side-quest-app-staging",
    https://qhcdckwtcjxwcxzqkkgq.supabase.co (publishable key in `env.js`), for trying
    changes first.
- **The app chooses by itself** (`env.js`, loaded first in `<head>`):
  - opened as a file (double-click `index.html`) → **staging**
  - the live GitHub Pages site → **production**
  - `?env=staging` on the live site → staging (to test on the phone in Safari)
  - `?env=production` locally → production (to look at real data)
- **On staging:**
  - a sticky dashed pill **„🧪 TEST"** at the top centre (`#env-badge`, theme colours)
  - the tab title starts with „🧪 TEST · "
  - **every localStorage key gets the prefix `staging:`** (`storageKey()` in `env.js`:
    progress, name, photo, theme, streak milestones, feedback timer), so testing never
    mixes with real progress, even on the live site
- **The webhook stays in production only:** the feedback email (Database Webhook → Edge
  Function → Resend) exists **only in production**.
  - Messages sent on staging land in the staging `feedback` table, with **no email**.
    Read them in the staging dashboard.
  - Never add the webhook to staging.
- **Setup files:**
  - `supabase/staging-schema.sql`: the complete current structure in one script (all 3
    tables, constraints, RLS, policies, grants), with no data and no webhook. Re-runnable
    and harmless.
  - `supabase/staging-data.sql`: a copy of all quests + special days from production,
    generated via the public read API (upsert, re-runnable). It's **in `.gitignore`**
    (it shows future special quests), and must **never be run in production**.
    - To refresh staging, ask Claude to regenerate it, or export/import CSV in the
      dashboard (quests first, then `daily_quest_overrides`).
  - Set up 24 Nov 2026: 106 quests and 1 special day, identical to production. Security
    checked with the staging key: quests / overrides are read-only (write → 401), and
    feedback is insert-only (select / update / delete / fake id → 401).
- **Owner's routine for every change (follow it):**
  1. **Database change:** write it as a new SQL file in `supabase/`.
  2. Run it in **staging** (staging project → SQL Editor).
  3. **Test locally:** double-click `index.html` (it uses staging and shows 🧪 TEST).
     On the phone, use the live site with `?env=staging` (only after the app is pushed;
     before that, test locally).
  4. When it works, run the same SQL in **production**.
  5. Check security with the publishable key (see "How to test").
  6. Only then **commit + push** the app.

  If the app changes but the database doesn't, steps 1–2 and 4 are skipped, but still
  test locally (staging) before pushing.
- `supabase/staging-schema.sql` must stay in step with production: every new SQL file
  for production should also be added to it (so a fresh staging can be rebuilt).

## Visit statistics (GoatCounter, Nov 2026)
- **Where to see them:** https://sidequest-app.goatcounter.com (the owner's GoatCounter
  account). Code `sidequest-app`.
- **Privacy-friendly:** no cookies, no personal data, no cookie banner needed.
  - GoatCounter itself records the browser, screen size, country (from the IP, which it
    doesn't store) and referrer.
- **Only on the live production site:**
  - `STATS_ON = APP_ENV === "production"` **and** `https:` **and** hostname
    `katerina-g59.github.io`
  - the script `https://gc.zgo.at/count.js` is added from JavaScript only then
  - never from a local file, never with `?env=staging`; not a single request goes there
- **Settings:**
  - `window.goatcounter = { no_onload: true }`, so the app counts the visit itself as
    path **„/"** (no `?datum=` or other parameters)
  - endpoint `data-goatcounter="https://sidequest-app.goatcounter.com/count"`
  - events fired before the script loads are queued
  - if the script is blocked or offline, nothing changes in the app
- **Events (short English names, fixed list `STATS_EVENTS`):**
  - `quest-generated`: „Dej mi side quest ✨" showed a quest
  - `quest-done`: Hotovo on the main card (only the first time)
  - `daily-done`: Hotovo on the Quest dne
  - `share`: the share window opened
  - `feedback-sent`: only after a successful send
  - `profile-opened`
  - `theme-vino` / `theme-levandule` / `theme-salvej` / `theme-noc` / `theme-vanoce`: only when the theme
    actually changes
  - `advent-opened` (the calendar opened), `advent-window` (a window opened for the first
    time), `advent-done` (Hotovo in the calendar)
  - `lang-cs` / `lang-en`: the language was switched by hand in the profile (not the
    automatic choice)
- **Rule (never break):**
  - events are sent **only** via `trackEvent(name)`, which ignores any name not in
    `STATS_EVENTS`
  - each sends only `{ path: name, title: name, event: true }`
  - **never** user text, quest texts or IDs, names, Instagram handles or photos
  - a new event = a new fixed English name added to `STATS_EVENTS`
- **The profile footer** shows „Návštěvy počítám anonymně, bez cookies 🍪✖️"
  (`#stats-note`).
- **Excluding the owner's own visits:**
  - **The hidden switch:** tap **5×** (within 3 s) on „Návštěvy počítám anonymně…" in
    the profile.
    - It shows „✓ Tohle zařízení se nepočítá"; 5× again → „Tohle zařízení se zase
      počítá".
    - It sets GoatCounter's own localStorage key **`skipgc` = `"t"`** (raw key, no
      staging prefix).
    - It works in the iPhone home-screen app too, which has its own storage, so do it
      once in each browser / app.
  - **Alternative in a browser:** open
    https://katerina-g59.github.io/side-quest-app/#toggle-goatcounter (the same
    setting).
- **Testing:**
  - locally, check there are no requests to `goatcounter` / `gc.zgo.at`
  - for the production path, use a test copy with `STATS_ON = true` and a fake
    `count.js` that records calls (never count real visits while testing)
  - on the live site, set `skipgc` first

## Online (GitHub)
- Live app: https://katerina-g59.github.io/side-quest-app/ (GitHub Pages, from branch `main`, folder `/`)
- Repository: https://github.com/katerina-g59/side-quest-app (public)
- To publish a change: `git add .` → `git commit -m "..."` → `git push`. The live site
  updates 1–2 minutes later. Commit messages are in English.
- Git signs commits as `katerina-g59` with the GitHub noreply email (never the real name
  or Gmail). Git is at `C:\Program Files\Git\cmd\git.exe` if `git` isn't on PATH.

## Important rules
1. **Must work by double-clicking `index.html` (no server).**
   - It needs internet, though, to load the quests from Supabase (`fetch` to an https
     address works from `file://`; the browser only blocks `fetch` of *local* files).
   - Don't add anything that needs a server, a build tool or npm.
2. **Every quest has a permanent, unique ID.**
   - Format: level + 3-digit number: `easy-001`, `medium-042`, `hard-120`.
   - A new quest gets the next unused number in its level.
   - Never change, renumber or reuse an ID, even after deleting a quest.
   - Fixing a quest's text is fine; its ID stays the same.
3. **Completed quests are saved in localStorage, by ID.**
   - Key `sideQuestDone`, value a JSON list of entries:
     `[{"id":"easy-003","date":null},{"id":"hard-007","date":"2026-11-06"}]`.
   - `date` is the local completion day as `YYYY-MM-DD`, or `null` for quests completed
     before dates were saved (Nov 2026).
   - Old format (a plain list of IDs, `["easy-003"]`) is converted on load to
     `{id, date: null}` and saved straight away. Mixed lists and duplicates are handled
     too, so never break this conversion.
   - Never save or compare by quest text.
   - All localStorage access is wrapped in try/catch, so the app still works when
     storage is blocked (it just doesn't remember).
   - Progress is per browser and per device.
4. **Users' photos never leave the browser.** The share feature draws them locally
   (canvas) and only the user sends the finished image, through her own share menu.
   The profile photo is stored only in localStorage on her device.
   Never upload, log or store a photo anywhere.
5. **Quest texts are in Czech; UI texts are in Czech and English.** The quests are
   written for women, so use feminine verb forms (e.g. „nebyla", „vděčná"). Code
   comments in the files are in Czech too.
   - **Every new text users see goes into `i18n.js` in BOTH languages** (never written
     straight into `index.html` or the script). `tests.html` shows ❌ if one is missing.
   - The feedback email, `deviceInfo()` and `tests.html` stay Czech.

## Languages (Czech + English, Dec 2026)
- **Status: live for everyone (launched 2 Dec 2026).** `I18N_ON = true` in `i18n.js`.
  It's an emergency off switch: `false` makes the app Czech-only again and hides the
  CZ / EN switch (nothing else changes, progress is kept).
- **The dictionary:** `TEXTS = { cs: {...}, en: {...} }` in `i18n.js`, with dotted keys by
  area (`main.*`, `level.*`, `cat.*`, `budget.*`, `filters.*`, `journal.*`, `daily.*`,
  `advent.*`, `streak.*`, `profile.*`, `theme.*`, `share.*`, `feedback.*`, …).
  - `t(key, params)` returns the text in `LANG`, filling `{name}` placeholders. A missing
    English text falls back to Czech, a missing key shows the key.
  - Static HTML: `data-i18n="key"` (text), `data-i18n-aria="key"` (aria-label, and
    `title` if present), `data-i18n-placeholder="key"`; filled by `applyStaticTexts()` at
    the start of the script. Texts built in JS call `t()`.
  - Plurals: `weeksText(n, lang)` in `streak.js`. Dates: `formatDayMonth` („16. 11." /
    „Nov 16") and `formatFullDate` („6. 11. 2026" / „Nov 6, 2026").
  - The share image texts are translated too (top line, pills, footer
    „Side Quest Generator · @after_hours_project_").
  - English is in the owner's voice: friendly and playful, not word-for-word. App name
    „Side Quest Generator"; levels Easy / Medium / Bold; „Quest of the day".
- **Choosing the language** (`loadLang()`): the saved choice in localStorage
  `sideQuestLang` (`staging:` prefixed on staging) wins; otherwise the browser language:
  `cs` or `sk` → Czech, anything else → English. `<html lang>` is set.
- **The switch:** section „Jazyk" in the profile (after Barvy), buttons CZ / EN. A tap
  saves the choice, sends `lang-cs` / `lang-en`, and **reloads the page**, reopening the
  profile afterwards (sessionStorage `sideQuestReopenProfile`). Progress, deník, streak,
  Advent windows, name, photo and theme are never touched.
- **Step 2 (quest texts, Dec 2026):** column `quests.text_en`, filled for all 177 quests
  by `supabase/fill-quest-english.sql`. Czech traditions (St. Barbara's branch, the
  walnut-shell boat) are kept with a short explanation. `loadQuests()` picks `text_en` in
  English, so the card, Quest of the day, Advent, deník and share image all follow.
  Missing `text_en` → Czech text. Progress is by ID, so switching never touches it.
- Both databases (staging + production) have `text_en` for all 177 quests (checked 2 Dec
  2026). Every new quest needs `text_en` too.
- **Testing:** `tests.html` (keys in both languages); in the app with headless Edge:
  `staging:sideQuestLang = "en"`, every `[data-i18n]` element equals `TEXTS.en[key]`,
  the switch back to CZ keeps progress, and quest texts follow the language (a quest
  without `text_en` shows Czech). `--accept-lang=en-US` / `sk-SK` / `de-DE` checks the
  automatic choice, also with `?env=production`.

## Look
- Colors (the Víno defaults in `:root` in `index.html`): wine `#772C3A`, cream `#F4E5A7`,
  dark brown `#35211F`, dusty pink `#E8C5C3`.
- **The variables are roles, not fixed colours** (other themes in `themes.js` replace
  them):
  - `--wine` = main colour, `--cream` = background, `--brown` = text,
    `--pink` = soft surfaces, `--field` = form fields
  - `--shadow-rgb` / `--wine-rgb` / `--pink-rgb` are for `rgba(var(--x-rgb), a)`
    shadows and hovers; `--backdrop` is behind popups
  - **Never hard-code a colour in CSS** (it would break the other themes, especially
    Noc, where the roles swap: dark background, light text, yellow main colour).
  - The only fixed colours are on the share image canvas (always wine), the Advent warm
    light / snow, the Vánoce decorations (bulbs `#E03B3B #F2C94C #2E9E5B #3B82D6
    #E07A3B`, flakes `#9DB8C9`; the same bulbs + gold `#F2C94C` on the Christmas share image),
    the white dashed safe-zone lines in the share preview (it's always wine / a photo),
    and the dark mask + white ring of the photo crop screen (it sits on the photo).
- Fonts (Google Fonts): Playfair Display for headings and quest text, Montserrat for
  everything else.
- Must also look good on a phone.

## How to test
- Open `index.html` straight from disk (`file:///…`), the way the user does.
  **A local file now uses STAGING** (badge „🧪 TEST", localStorage keys prefixed
  `staging:`). Test scripts that write localStorage directly must use the prefix (or
  `storageKey()`), or open with `?env=production`.
- **Environment checks:**
  - file → staging (badge, title, all requests to the staging host, keys prefixed)
  - `?env=production` locally → production (no badge, no prefix)
  - `?datum=2026-11-29` on staging shows the special day
  - the badge stays visible when scrolled
- Note: the built-in browser pane turns local files into a snapshot, so test with real
  Edge/Chrome instead, e.g. headless Edge (`msedge --headless=new --dump-dom` or
  `--screenshot`) on a copy of the files in a temporary folder.
- After changes, check:
  - quests load (96 in Nov 2026, all with a valid budget), and the progress counts are right
  - Filtry popup (options change nothing until „Potvrdit filtry", closing without
    confirming discards, Zrušit filtry cancels everything at once, tags, both "nothing matches"
    messages), Hotovo / Zpět and deník work
  - a copy with a wrong `SUPABASE_URL` shows the friendly error, and the button retries
  - „Sdílet 📤":
    - The button shows and hides with „Zpět", and the deník has one per quest.
    - The image is 1080×1920 with the card inside the safe zone at both drag limits, and
      a long quest fits at 44 px or more.
    - Moving the card: simulate drags with `PointerEvent`s on `#share-card-layer` and keys
      on it. Check that the card's visible spot in the preview (layer position) equals
      `shareCardY` and that the final image equals a reference drawn at that spot (and
      differs from one 30 px off): default, after a drag, both limits, after keys, a long
      quest and the Advent card. Also guides on drag / keyboard focus, `touch-action`,
      the blocked `touchmove`, and that reopening starts in the lower third again.
    - Headless Edge doesn't wait for `toBlob` / image decoding in virtual time: check the
      composed canvas (wrap `canvasToBlob` and keep only the last 2 canvases, or memory
      runs out).
    - The card-only PNG has transparent corners.
    - A JPEG with EXIF orientation 6 comes out upright, and an 8000×6000 photo works.
    - The share / fallback paths work (stub `navigator.share` / `canShare`).
    - The only network requests are fonts and the Supabase quests read.
    - Test photos go in as base64 in a `.js` file, set via `DataTransfer` on the input.
    - Headless Edge's `--virtual-time-budget` doesn't wait for decoding big images or
      `createImageBitmap`: give it real time (a busy loop) or check the canvases
      directly.
  - Profile:
    - The main screen has no deník / Začít znovu / Napiš mi / footer.
    - The avatar shows ★ or the letter, and the name survives a reload and is shown as
      plain text (no HTML).
    - The badge shows ⚠ / 🔥 / hidden, and the badge + avatar open the profile.
    - The greeting, streak + hint + longest, and stats (total, per level, Quest dne
      count) are right.
    - Deník / Napiš mi open over the profile; Začít znovu keeps the name.
    - The tests reload the page mid-way, so carry the results over in sessionStorage.
    - **Photo:**
      - the EXIF-6 test photo comes out upright in the 256×256 square
      - 8000×6000 works (working copy ≤ 1024 on the short side) and is stored small
      - crop screen: starts at 1× centred and covers the circle; drag, far drags (edges
        never inside), pinch (finger distance ×2 = zoom ×2, max 3×), slider, wheel and
        keys; the saved 256×256 equals the visible square (compare with a reference
        drawn from the working copy); ✕ / Esc / Zrušit keep the old photo
      - simulate drag / pinch with `PointerEvent`s (two `pointerId`s) on `#crop-area`
      - both circles update, and the photo survives a reload
      - Odebrat brings back the letter
      - a broken file gives the friendly message
      - full storage (stub `setItem` throwing) gives the note
      - a tampered value is ignored
      - Začít znovu keeps the photo
      - no network request contains the photo
    - Photo decoding needs real time in headless Edge (busy loop), as with sharing.
  - Themes:
    - `tests.html` (contrast) all ✅
    - in the app: each theme switches background, title, button, card, popups and the
      browser bar; the choice survives a reload with no flash (check `--cream` at the
      very start of `<body>`)
    - an unknown saved value → Víno; blocked storage still switches; Začít znovu keeps
      the theme
    - Noc form fields are dark with light text; the share image stays wine
    - Headless Edge doesn't run CSS transitions: add `*{transition:none!important}` in
      the test copy before comparing computed colours.
  - Streak: `tests.html` shows all ✅. In the app:
    - the badge + profile text + hint, Hotovo → +1, Zpět → back
    - milestone celebration once (none on load, gone after Zpět)
    - Quest dne Hotovo counts
    - deník longest
    - share top line
    - Začít znovu → hidden + milestones cleared
    - `?datum=` next week (kept + hint) and 2 weeks later (0)
  - Advent calendar (time travel with `?datum=` on staging):
    - **`2026-11-30`:** Quest dne pill, no calendar; Advent quests never in the
      generator.
    - **`2026-12-01`:**
      - the calendar pill opens the calendar; Quest dne = window 1
      - only window 1 is unlocked + twinkles; window 2 shakes with the message
      - opening a window saves it; Hotovo → deník, ✓, „1/24", pill ✓
      - Zpět works; Sdílet opens over the calendar
    - **`2026-12-13`:** windows 1–13 unlocked, opened ones remembered.
    - **`2026-12-24`:** all unlocked, and the house fits without scrolling on 390×844,
      375×667 and 320×568.
    - **`2026-12-28`:** still the calendar, no "today" window.
    - **`2027-01-02`:** the Quest dne is back, and the deník keeps Advent quests.
    - In a preview, Hotovo still saves the real date, so check streak behaviour with
      that in mind.
  - Quest dne:
    - Special days (like 29. 11. 2026) make the old "today = automatic quest" checks
      fail, and quests added later make rounds different sizes. Check the deck rules
      directly (pool, every pick from the pool, gap ≥ 30 days, same date → same
      quest).
    - **Simulate 3 years:** the same date gives the same quest, no repeats within a
      round, every quest once per round, the gap before a repeat is ≥ 30 days, and
      only the right pool is used.
    - **Prague midnight:** check winter, summer and both clock-change days.
    - **Stability:** adding a fake quest with `added_on` = today changes nothing until
      the next round; removing a quest changes today in ~30 %.
    - **The pill + popup:** the pill is the first item of the top row (left), opens and
      closes the popup, and shows ✓ when done. Inside: Hotovo / Zpět / Sdílet (Sdílet opens over the
      popup), "already done", filters ignored, a stubbed
      override (any quest + a special-only one), and override fetch failing →
      automatic.
    - **Address:** `?datum=` and an invalid `?datum=`; a wrong `SUPABASE_URL` shows the
      friendly message.
    - Load the test script in `<head>` (to stub `fetch`) and start it on
      `DOMContentLoaded`.
  - „Napiš mi 💌": send stays faded without type/text, counter, bug note only for
    „Chyba 🐛", thank-you after sending, error keeps the text, 30 s wait message
- After any database change, recheck with the publishable key (e.g. `curl`) that
  `quests`: insert / update / delete are still refused, and `feedback`: insert works
  (with `Prefer: return=minimal`) but select / update / delete are refused.
- After changing `feedback-email`: calling `…/functions/v1/super-responder` without /
  with a wrong `x-webhook-secret` must give `401`, and a test row in `feedback` must produce one email.

## Working with the user
The owner is a beginner. Explain plans in simple words and wait for approval before
writing code.

## Roadmap / ideas
- ~~**Quest categories**~~ – done (6 categories + filter). Every level has at least
  4 quests in every category (96 quests in total, Nov 2026).
- ~~**Putting the app online with GitHub Pages**~~ – done, see "Online (GitHub)" above.
- ⭐ **Mobile polish + your own icon**: make it look great on phones. The icon is done
  (`icon.png`, also the tab icon). Still to do: further mobile polish. Maybe a version
  with thicker lines for the tab, if the thin star looks too faint there.
- ~~**„Zpět" (undo) for „Hotovo ✓"**~~ – done (undo for the most recent completion).
- ~~**List of completed quests**~~ – done as „Můj deník 📖" (view only, with dates).
- ~~**Budget filter**~~ – done (Nov 2026): `budget` in Supabase, Budget section in the
  Filtry popup, budget label on the card.
- ~~**Hide filters under one button**~~ – done as the „Filtry" popup with tags.
- ~~**Feedback form**~~ – done (Nov 2026) as „Napiš mi 💌", see the `feedback` table above.
- ~~**Email notification when new feedback arrives**~~ – done (Nov 2026): Database
  Webhook → Edge Function `feedback-email` → Resend, see above.
- ~~**Multi-select in filters**~~ – done (Nov 2026): several options per section, one tag
  per option.
- ~~**Sharing a completed quest as an Instagram story**~~ – done (Nov 2026): „Sdílet 📤".
- ~~**Freely movable card on the share image (drag with a finger)**~~ – done (Dec 2026):
  drag up / down, arrow keys, safe-zone lines; the Nahoře / Dole buttons are gone.
- ~~**Quest dne**~~ – done (Nov 2026): daily shared quest, special days, special-only quests.
- ~~**Streak**~~ – done (Nov 2026) as a gentle **weekly** streak (any quest counts), see
  above. (The original idea was days in a row of Quest dne; the owner chose weeks.)
- **Profile ("Můj profil"):**
  - ~~**Phase 1**~~ done (22 Nov 2026): avatar (letter / ★) + streak badge, sheet with
    name, streak, stats, deník, Napiš mi, Instagram, credit and Začít znovu; the main
    screen is lightened.
  - **Phase 2:**
    - ~~**profile photo**~~ done (Nov 2026): 256×256, localStorage only (crop screen
      since Dec 2026)
    - ~~**colour themes**~~ done (Nov 2026): Víno, Levandule, Šalvěj, Noc (yellow), see
      above
  - **More colours (owner's wish):**
    - more app themes (each one only needs a new entry in `THEMES`; `tests.html`
      checks its contrast automatically)
    - more colour options for the share image / card (today always brand wine), e.g.
      picking a card colour or matching the chosen theme
  - ~~**Better photo crop**~~ – done (Dec 2026): crop screen with drag, pinch, slider,
    saves the chosen 256×256 square.
  - The original idea notes follow. Goal:
  a lighter main screen (the owner finds the app getting heavy and samey).
  - **Entry:** a round avatar button in the top-right corner (her photo, else her first
    letter, else a star). It opens a full-screen sheet (a `<dialog>`, slides up on a
    phone, ✕ to close). Not a separate page, so double-clicking `index.html` still works.
  - **Contents:**
    1. Profile picture + name (optional), e.g. „Ahoj, Káťo ✨".
    2. „Můj deník 📖" moves here (off the main screen).
    3. Small stats: total completed, per level, Quest dne count; the 🔥 streak later.
    4. **Colour themes** (the owner likes them): Víno (default, today's colours),
       Levandule, Šalvěj, Noc (dark). A theme swaps the 4 `:root` colours; check text
       contrast for each.
    5. **„Začít znovu" and „Napiš mi 💌" move here** (owner's decision), plus the
       Instagram link.
  - Main screen afterwards: Quest dne, levels, button, card.
  - **Storage:** everything stays on the device (localStorage, in try/catch, like
    progress). No accounts. Each browser/device (and iPhone Safari vs. home-screen app)
    has its own profile; links to the "syncing" idea below.
  - **Privacy:** the profile photo follows rule 4 (never leaves the browser). Store it
    downscaled to a small circle, e.g. 256×256, so it's tiny.
  - Maybe later: her name on the share image („Splnila Káťa ✅"), only if she opts in.
  - **Streak next to the profile picture (owner's wish):** e.g. „🔥 3" when she has
    already completed a quest this week, „⚠ 3" when this week still has no quest
    (uses `computeStreak(...).thisWeekDone` from `streak.js`).
  - **Suggested order:** (1) avatar + sheet with photo, name and deník; (2) stats +
    moving Začít znovu / Napiš mi; (3) themes. The Quest dne pill now sits in the top
    row too (left).
- ~~**Advent calendar**~~ – done (Dec 2026), see above.
- ~~**English version**~~ – done and live (Dec 2026): app texts + quest texts, CZ / EN
  switch in the profile. Watch `lang-cs` / `lang-en` in GoatCounter.
- **Advent calendar 2027:** before December 2027, add overrides for 2027-12-01 … 24
  (reuse or rewrite the 24 quests; the Advent Sundays move to 5., 12. and 19. 12.).
- **Syncing progress across devices (later)**, so the phone and the computer know
  the same completed quests. This would need an account or a small online storage
  service. Because progress is already stored by ID, it can be moved there later.
