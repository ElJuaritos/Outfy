-- Preferencias de estilo del onboarding
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS estilos text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS tonos_favoritos text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS talla text
    CHECK (talla IS NULL OR talla = ANY (ARRAY['XS','S','M','L','XL']));
