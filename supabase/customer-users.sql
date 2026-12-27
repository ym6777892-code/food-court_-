-- Customer login registry (RLS-protected: customers only write their own row; only admin reads all)
CREATE TABLE IF NOT EXISTS public.customer_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  name text,
  photo_url text,
  provider text DEFAULT 'google',
  notifications boolean NOT NULL DEFAULT true,
  login_count integer NOT NULL DEFAULT 1,
  last_login_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_users ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.customer_users TO authenticated;

-- Customer can read only their own row; admin can read all rows
DROP POLICY IF EXISTS fc_read_customer_users ON public.customer_users;
CREATE POLICY fc_read_customer_users
  ON public.customer_users FOR SELECT TO authenticated
  USING (
    auth.uid() = id
    OR auth.uid() = '04ee404b-fcc7-4886-9f47-ccc0d5e79484'::uuid
  );

-- Customer can insert only their own row
DROP POLICY IF EXISTS fc_insert_own_customer_user ON public.customer_users;
CREATE POLICY fc_insert_own_customer_user
  ON public.customer_users FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Customer can update only their own row
DROP POLICY IF EXISTS fc_update_own_customer_user ON public.customer_users;
CREATE POLICY fc_update_own_customer_user
  ON public.customer_users FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
