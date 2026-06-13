-- ═══════════════════════════════════════════════════════════════════════════
-- TravelVault – Complete Supabase SQL Schema
-- Run this entire script in your Supabase SQL Editor (Settings → SQL Editor)
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── 0. Enable UUID extension ─────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── 1. PROFILES ──────────────────────────────────────────────────────────────
-- Extends Supabase Auth users with role and display info

CREATE TABLE IF NOT EXISTS public.profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email        TEXT NOT NULL,
  full_name    TEXT NOT NULL DEFAULT '',
  avatar_url   TEXT,
  role         TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── 2. CATEGORIES ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  icon        TEXT NOT NULL DEFAULT '📌',
  color       TEXT NOT NULL DEFAULT '#1a3c2e',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default categories
INSERT INTO public.categories (name, icon, color) VALUES
  ('Flights',       '✈️',  '#1a3c2e'),
  ('Accommodation', '🏨',  '#2a5c46'),
  ('Food & Dining', '🍽️', '#c9a84c'),
  ('Transport',     '🚗',  '#a8873a'),
  ('Activities',    '🎭',  '#1a7a4a'),
  ('Shopping',      '🛍️', '#5a3a8a'),
  ('Other',         '📌',  '#4a4a4a')
ON CONFLICT DO NOTHING;

-- ─── 3. CONTRIBUTIONS ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.contributions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS contributions_user_id_idx ON public.contributions(user_id);
CREATE INDEX IF NOT EXISTS contributions_created_at_idx ON public.contributions(created_at DESC);

-- ─── 4. EXPENSES ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.expenses (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id  UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  amount       NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  description  TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  receipt_url  TEXT,
  approved_by  UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS expenses_user_id_idx     ON public.expenses(user_id);
CREATE INDEX IF NOT EXISTS expenses_status_idx      ON public.expenses(status);
CREATE INDEX IF NOT EXISTS expenses_created_at_idx  ON public.expenses(created_at DESC);
CREATE INDEX IF NOT EXISTS expenses_category_id_idx ON public.expenses(category_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_expenses_updated_at ON public.expenses;
CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ─── 5. ROW LEVEL SECURITY ────────────────────────────────────────────────────

ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses      ENABLE ROW LEVEL SECURITY;

-- ── Helper: is current user an admin? ──
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ── Profiles RLS ──────────────────────────────────────────────────────────────

-- All authenticated users can read all profiles (needed for member list)
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT TO authenticated USING (true);

-- Users can update their own profile (name, avatar)
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Admins can update any profile (for role changes)
DROP POLICY IF EXISTS "profiles_update_admin" ON public.profiles;
CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Only the trigger (SECURITY DEFINER) inserts profiles
DROP POLICY IF EXISTS "profiles_insert_trigger" ON public.profiles;
CREATE POLICY "profiles_insert_trigger" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- ── Categories RLS ────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "categories_select" ON public.categories;
CREATE POLICY "categories_select" ON public.categories
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ── Contributions RLS ─────────────────────────────────────────────────────────

-- All members can view all contributions (group transparency)
DROP POLICY IF EXISTS "contributions_select" ON public.contributions;
CREATE POLICY "contributions_select" ON public.contributions
  FOR SELECT TO authenticated USING (true);

-- Members can insert their own contributions
DROP POLICY IF EXISTS "contributions_insert_own" ON public.contributions;
CREATE POLICY "contributions_insert_own" ON public.contributions
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Admins can insert contributions for any user
DROP POLICY IF EXISTS "contributions_insert_admin" ON public.contributions;
CREATE POLICY "contributions_insert_admin" ON public.contributions
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- Admins can delete contributions
DROP POLICY IF EXISTS "contributions_delete_admin" ON public.contributions;
CREATE POLICY "contributions_delete_admin" ON public.contributions
  FOR DELETE TO authenticated USING (public.is_admin());

-- ── Expenses RLS ──────────────────────────────────────────────────────────────

-- All members can view all expenses
DROP POLICY IF EXISTS "expenses_select" ON public.expenses;
CREATE POLICY "expenses_select" ON public.expenses
  FOR SELECT TO authenticated USING (true);

-- Members can submit expenses for themselves
DROP POLICY IF EXISTS "expenses_insert_own" ON public.expenses;
CREATE POLICY "expenses_insert_own" ON public.expenses
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

-- Members can delete their own pending expenses
DROP POLICY IF EXISTS "expenses_delete_own_pending" ON public.expenses;
CREATE POLICY "expenses_delete_own_pending" ON public.expenses
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending');

-- Admins can update any expense (approve/reject) and delete any
DROP POLICY IF EXISTS "expenses_admin_update" ON public.expenses;
CREATE POLICY "expenses_admin_update" ON public.expenses
  FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "expenses_admin_delete" ON public.expenses;
CREATE POLICY "expenses_admin_delete" ON public.expenses
  FOR DELETE TO authenticated USING (public.is_admin());

-- ─── 6. REALTIME ──────────────────────────────────────────────────────────────

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.contributions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- ─── 7. USEFUL VIEWS ──────────────────────────────────────────────────────────

-- Financial summary view
CREATE OR REPLACE VIEW public.financial_summary AS
SELECT
  (SELECT COALESCE(SUM(amount), 0) FROM public.contributions)                          AS total_pooled,
  (SELECT COALESCE(SUM(amount), 0) FROM public.expenses WHERE status = 'approved')     AS total_spent,
  (SELECT COALESCE(SUM(amount), 0) FROM public.contributions)
  - (SELECT COALESCE(SUM(amount), 0) FROM public.expenses WHERE status = 'approved')   AS remaining,
  (SELECT COALESCE(SUM(amount), 0) FROM public.expenses WHERE status = 'pending')      AS pending_amount,
  (SELECT COUNT(*) FROM public.contributions)                                           AS contribution_count,
  (SELECT COUNT(*) FROM public.expenses WHERE status = 'approved')                     AS approved_expense_count;

-- Member net balance view
CREATE OR REPLACE VIEW public.member_net_balance AS
SELECT
  p.id,
  p.full_name,
  p.email,
  p.role,
  COALESCE(c.total_contributed, 0) AS total_contributed,
  COALESCE(e.total_spent, 0)       AS total_spent,
  COALESCE(c.total_contributed, 0) - COALESCE(e.total_spent, 0) AS net_balance
FROM public.profiles p
LEFT JOIN (
  SELECT user_id, SUM(amount) AS total_contributed FROM public.contributions GROUP BY user_id
) c ON c.user_id = p.id
LEFT JOIN (
  SELECT user_id, SUM(amount) AS total_spent FROM public.expenses WHERE status = 'approved' GROUP BY user_id
) e ON e.user_id = p.id
ORDER BY net_balance DESC;

-- ═══════════════════════════════════════════════════════════════════════════
-- END OF SCHEMA
-- After running:
-- 1. Go to Authentication → Settings → Enable Email Auth
-- 2. Create your first admin user via Auth → Users → Invite
-- 3. Then run: UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
-- ═══════════════════════════════════════════════════════════════════════════
