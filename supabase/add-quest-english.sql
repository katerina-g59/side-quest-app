-- Side Quest Generátor – anglický text questu (krok 2 překladu, prosinec 2026)
-- Jak použít: Supabase → SQL Editor → vložit celý soubor → Run. Jde spustit i znovu
-- (nic nesmaže, české texty ani nic jiného se nemění).
--
-- DŮLEŽITÉ: spusť to na stagingu I v produkci DŘÍV, než se na web nahraje nová verze
-- appky (ta už se na sloupec text_en ptá; bez něj by se questy nenačetly).
-- Samotné anglické texty doplní fill-quest-english.sql.

-- Anglický text questu (nepovinný). Když chybí, appka v angličtině ukáže český text.
alter table public.quests add column if not exists text_en text;

-- Když je vyplněný, nesmí být prázdný (jen mezery) ani delší než 500 znaků
alter table public.quests drop constraint if exists quests_text_en_check;
alter table public.quests add constraint quests_text_en_check
  check (text_en is null or (length(trim(text_en)) > 0 and length(text_en) <= 500));

-- Oprávnění se nemění: veřejný klíč (anon) smí questy dál jen číst
-- (GRANT SELECT na celou tabulku platí i pro nový sloupec). Nic dalšího se nepovoluje.
