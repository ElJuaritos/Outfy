-- Grants Data API + publicación PowerSync para tablas del clóset
-- Proyecto: user-supabase_outfy
-- Nota: crear powersync_role manualmente (ver docs/supabase.md) antes de conectar PowerSync Cloud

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
