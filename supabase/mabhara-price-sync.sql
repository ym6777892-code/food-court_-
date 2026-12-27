-- Sync Mabhara prices with latest Excel (منيو مبهرة.xlsx) & remove cancelled/duplicate items
-- Run once in Supabase SQL Editor. Does NOT touch any other restaurant.

-- 1) Update prices to latest Excel selling prices
UPDATE public.menu_items SET price = 120, updated_at = now() WHERE id = 'mabhara_pasta_07';   -- بيني أرابياتا (235 -> 120)
UPDATE public.menu_items SET price = 180, updated_at = now() WHERE id = 'mabhara_noodles_01'; -- نودلز دجاج (185 -> 180)
UPDATE public.menu_items SET price = 305, updated_at = now() WHERE id = 'mabhara_biryani_04'; -- أرز برياني دجاج (335 -> 305)

-- 2) Remove cancelled item ("لاغي" in Excel) & higher-priced duplicate pasta items
DELETE FROM public.menu_items
WHERE id IN (
  'mabhara_soups_01', -- شوربة كريمي تشكن مشروم (لاغي)
  'mabhara_pasta_04', -- بيني بيستو 275 (مكرر — أبقينا بيستو تشيكن 250)
  'mabhara_pasta_13', -- باستا ميت بولز 280 (مكرر — أبقينا سباجيتي كرات اللحم 250)
  'mabhara_pasta_12'  -- فروت دي ماري 350 (مكرر — أبقينا بيني سي فود 305)
);
