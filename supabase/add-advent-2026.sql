-- Side Quest Generátor – ADVENTNÍ KALENDÁŘ 2026: 24 questů + jejich dny (1.–24. 12. 2026)
--
-- Jak použít (rutina: nejdřív staging, pak produkce):
--   1. projekt "side-quest-app-staging" → SQL Editor → vložit celý soubor → Run → otestovat
--   2. až pak stejný soubor v produkci
-- Jde spustit i znovu: questy se přeskočí, dny se jen znovu nastaví na stejné questy.
--
-- Všechny questy jsou special_only = true: nikdy se neobjeví v „Dej mi side quest ✨"
-- ani v automatickém Questu dne – jen v adventním kalendáři / jako Quest dne ve svůj den.
-- Oprávnění se nemění: veřejný klíč smí obě tabulky dál jen ČÍST.
--
-- ID: další volná čísla (lehké od easy-045, střední od medium-056).
-- Pro další roky: questy zůstanou, jen se přidají nové řádky do daily_quest_overrides
-- s daty daného roku (pozor, adventní neděle se posouvají).

-- 1) 24 adventních questů
insert into public.quests (id, level, category, budget, text, special_only) values
  ('easy-045',   'easy',   'metime',        'zdarma', 'Vyber si vánoční film a pusť si ho večer pod dekou a s čajem.', true),
  ('easy-046',   'easy',   'komunita',      'zdarma', 'Napiš někomu, s kým ses letos neviděla, že na ni myslíš.', true),
  ('easy-047',   'easy',   'kreativita',    'do500',  'Vystřihni z papíru sněhové vločky a nalep je na okno.', true),
  ('easy-048',   'easy',   'dobrodruzstvi', 'zdarma', 'Svatá Barbora: Uřízni si (s dovolením majitele stromu) třešňovou větvičku a dej ji do vody. Když do Vánoc vykvete, čeká tě štěstí.', true),
  ('easy-049',   'easy',   'komunita',      'do500',  'Mikuláš: Nech někomu za dveřmi nebo na stole malou sladkou nadílku.', true),
  ('medium-056', 'medium', 'kreativita',    'do500',  'Druhá adventní neděle: Upeč první várku cukroví a pusť si k tomu koledy.', true),
  ('easy-050',   'easy',   'metime',        'zdarma', 'Udělej si večer bez obrazovek, jen při svíčkách.', true),
  ('easy-051',   'easy',   'vzdelavani',    'zdarma', 'Zjisti, odkud pochází jedna vánoční tradice, kterou dodržuješ.', true),
  ('easy-052',   'easy',   'komunita',      'zdarma', 'Pochval dnes někoho v práci za něco, čeho si nikdo nevšiml.', true),
  ('medium-057', 'medium', 'dobrodruzstvi', 'do500',  'Zajdi na vánoční trhy a ochutnej něco, co jsi tam ještě nikdy neměla.', true),
  ('easy-053',   'easy',   'kreativita',    'zdarma', 'Vyrob z toho, co najdeš doma, jednu vánoční ozdobu.', true),
  ('easy-054',   'easy',   'metime',        'do500',  'Kup si vánoční hrnek nebo svíčku jen pro sebe.', true),
  ('medium-058', 'medium', 'komunita',      'do500',  'Třetí adventní neděle: Napiš a pošli poštou aspoň tři vánoční přání.', true),
  ('easy-055',   'easy',   'odvaha',        'zdarma', 'Zazpívej si nahlas jednu koledu, i když tě někdo uslyší. Pokud hraješ na nějaký hudební nástroj, tak si i zahraj.', true),
  ('easy-056',   'easy',   'komunita',      'do500',  'Kup něco ze seznamu vánočních přání útulku nebo charity.', true),
  ('easy-057',   'easy',   'vzdelavani',    'zdarma', 'Nauč se říct „Veselé Vánoce" v pěti jazycích.', true),
  ('easy-058',   'easy',   'metime',        'zdarma', 'Projdi se večer ulicemi a koukej na vánoční výzdobu v oknech.', true),
  ('easy-059',   'easy',   'kreativita',    'zdarma', 'Najdi nějakou tradici, kterou nedodržuješ, a buď ji proveď, nebo si připrav všechno, co k ní potřebuješ.', true),
  ('medium-059', 'medium', 'kreativita',    'zdarma', 'Zabal dárky tak hezky, jako by šly do výlohy.', true),
  ('medium-060', 'medium', 'metime',        'do500',  'Čtvrtá adventní neděle: Horká čokoláda, kniha a žádný úklid. Celý den.', true),
  ('easy-060',   'easy',   'odvaha',        'zdarma', 'Škrtni ze svého předvánočního seznamu jednu věc, kterou dělat nemusíš.', true),
  ('easy-061',   'easy',   'komunita',      'zdarma', 'Podívej se s někým blízkým na staré fotky z Vánoc.', true),
  ('easy-062',   'easy',   'dobrodruzstvi', 'zdarma', 'Vyjdi večer ven a najdi nejhezčí vánoční stromeček ve svém okolí.', true),
  ('easy-063',   'easy',   'kreativita',    'zdarma', 'Štědrý den: Pusť po vodě lodičku ze skořápky ořechu se svíčkou.', true)
on conflict (id) do nothing;

-- 2) Okénka = speciální dny 1.–24. 12. 2026 (Quest dne v ten den = okénko)
insert into public.daily_quest_overrides (date, quest_id) values
  ('2026-12-01', 'easy-045'),
  ('2026-12-02', 'easy-046'),
  ('2026-12-03', 'easy-047'),
  ('2026-12-04', 'easy-048'),
  ('2026-12-05', 'easy-049'),
  ('2026-12-06', 'medium-056'),
  ('2026-12-07', 'easy-050'),
  ('2026-12-08', 'easy-051'),
  ('2026-12-09', 'easy-052'),
  ('2026-12-10', 'medium-057'),
  ('2026-12-11', 'easy-053'),
  ('2026-12-12', 'easy-054'),
  ('2026-12-13', 'medium-058'),
  ('2026-12-14', 'easy-055'),
  ('2026-12-15', 'easy-056'),
  ('2026-12-16', 'easy-057'),
  ('2026-12-17', 'easy-058'),
  ('2026-12-18', 'easy-059'),
  ('2026-12-19', 'medium-059'),
  ('2026-12-20', 'medium-060'),
  ('2026-12-21', 'easy-060'),
  ('2026-12-22', 'easy-061'),
  ('2026-12-23', 'easy-062'),
  ('2026-12-24', 'easy-063')
on conflict (date) do update set quest_id = excluded.quest_id;

-- Kontrola: 24 adventních questů a 24 dní v prosinci 2026
select
  (select count(*) from public.quests
     where special_only and id in (select quest_id from public.daily_quest_overrides
                                   where date between '2026-12-01' and '2026-12-24')) as adventnich_questu,
  (select count(*) from public.daily_quest_overrides
     where date between '2026-12-01' and '2026-12-24') as adventnich_dnu;
