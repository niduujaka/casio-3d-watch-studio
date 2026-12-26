-- ============================================================================
-- HOROLOGY ATLAS — Supabase PostgreSQL Schema, Storage Bucket & RLS Policies
-- Jalankan SQL ini 1x di Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Tabel katalog jam 3D
CREATE TABLE IF NOT EXISTS public.watches (
  id TEXT PRIMARY KEY,
  rank INTEGER NOT NULL DEFAULT 1,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_watches_rank ON public.watches (rank ASC);

-- 2. Aktifkan Row Level Security (RLS)
--    - Pengunjung publik (anon): HANYA BISA READ (SELECT)
--    - Admin yang login (authenticated): BISA CREATE / UPDATE / DELETE
ALTER TABLE public.watches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view watches" ON public.watches;
CREATE POLICY "Public can view watches"
  ON public.watches
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated admins can insert watches" ON public.watches;
CREATE POLICY "Authenticated admins can insert watches"
  ON public.watches
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated admins can update watches" ON public.watches;
CREATE POLICY "Authenticated admins can update watches"
  ON public.watches
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated admins can delete watches" ON public.watches;
CREATE POLICY "Authenticated admins can delete watches"
  ON public.watches
  FOR DELETE
  TO authenticated
  USING (true);

-- 3. Storage Bucket untuk upload file 3D (.glb) & thumbnail gambar
INSERT INTO storage.buckets (id, name, public)
VALUES ('watch-assets', 'watch-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can read watch assets" ON storage.objects;
CREATE POLICY "Public can read watch assets"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'watch-assets');

DROP POLICY IF EXISTS "Authenticated admins can upload watch assets" ON storage.objects;
CREATE POLICY "Authenticated admins can upload watch assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'watch-assets');

DROP POLICY IF EXISTS "Authenticated admins can update watch assets" ON storage.objects;
CREATE POLICY "Authenticated admins can update watch assets"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'watch-assets');

DROP POLICY IF EXISTS "Authenticated admins can delete watch assets" ON storage.objects;
CREATE POLICY "Authenticated admins can delete watch assets"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'watch-assets');
