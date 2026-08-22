-- Grants Data API para tablas del clóset (acceso directo authenticated + RLS).
-- Proyecto: user-supabase_outfy
-- Nota histórica: esta migración también creó la publicación `powersync` (WAL) para un sync
-- offline que nunca se activó. Eliminada en 20260730120000_drop_powersync_publication.sql.
-- Los GRANTs siguen siendo necesarios para el modo online-only actual.

GRANT SELECT, INSERT, UPDATE, DELETE ON public.garments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outfits TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outfit_feedback TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'powersync') THEN
    CREATE PUBLICATION powersync
      FOR TABLE public.garments, public.outfits, public.outfit_feedback;
  END IF;
END $$;
