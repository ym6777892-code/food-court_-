-- Site-wide tax/VAT settings synced across all customer devices
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY,
  vat_rate numeric NOT NULL DEFAULT 14,
  vat_included boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.site_settings (id, vat_rate, vat_included)
VALUES ('default', 14, true)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.site_settings TO authenticated;

DROP POLICY IF EXISTS fc_public_read_site_settings ON public.site_settings;
CREATE POLICY fc_public_read_site_settings
  ON public.site_settings FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS fc_admin_insert_site_settings ON public.site_settings;
CREATE POLICY fc_admin_insert_site_settings
  ON public.site_settings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid);

DROP POLICY IF EXISTS fc_admin_update_site_settings ON public.site_settings;
CREATE POLICY fc_admin_update_site_settings
  ON public.site_settings FOR UPDATE TO authenticated
  USING (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid)
  WITH CHECK (auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid);
