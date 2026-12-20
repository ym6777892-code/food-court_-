-- Review existing policies before applying. PostgreSQL combines permissive
-- policies with OR, so older policies that grant broader access remain active.

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS price_options jsonb,
  ADD COLUMN IF NOT EXISTS section_title_ar text,
  ADD COLUMN IF NOT EXISTS section_title_en text,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.menu_items TO anon, authenticated;
GRANT INSERT, UPDATE ON public.menu_items TO authenticated;
GRANT SELECT ON public.offers TO anon, authenticated;
GRANT INSERT, DELETE ON public.offers TO authenticated;

DROP POLICY IF EXISTS fc_public_read_menu_items ON public.menu_items;
CREATE POLICY fc_public_read_menu_items
  ON public.menu_items FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS fc_admin_insert_menu_items ON public.menu_items;
CREATE POLICY fc_admin_insert_menu_items
  ON public.menu_items FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid);

DROP POLICY IF EXISTS fc_admin_update_menu_items ON public.menu_items;
CREATE POLICY fc_admin_update_menu_items
  ON public.menu_items FOR UPDATE TO authenticated
  USING (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid)
  WITH CHECK (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid);

DROP POLICY IF EXISTS fc_public_read_offers ON public.offers;
CREATE POLICY fc_public_read_offers
  ON public.offers FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS fc_admin_insert_offers ON public.offers;
CREATE POLICY fc_admin_insert_offers
  ON public.offers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid);

DROP POLICY IF EXISTS fc_admin_delete_offers ON public.offers;
CREATE POLICY fc_admin_delete_offers
  ON public.offers FOR DELETE TO authenticated
  USING (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid);
