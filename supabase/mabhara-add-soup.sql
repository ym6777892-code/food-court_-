-- Restore/Add شوربة كريمي تشكن مشروم to Mabhara (price from منيو مبهرة.xlsx row 3: 210 EGP)
INSERT INTO public.menu_items (
  id, brand_id, section_id, section_title_ar, section_title_en,
  name_ar, name_en, desc_ar, desc_en,
  price, prices, price_options, badge, image_url, available, odoo_id, sort_order, updated_at
) VALUES (
  'mabhara_soups_01', 'mabhara', 'soups', 'شوربات', 'Soups',
  'شوربة كريمي تشكن مشروم', 'Creamy Chicken Mushroom Soup', '', '',
  210, NULL, NULL, NULL, NULL, true, NULL, 0, now()
)
ON CONFLICT (id) DO UPDATE SET
  price = 210,
  available = true,
  updated_at = now();
