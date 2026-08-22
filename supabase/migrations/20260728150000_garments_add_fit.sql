-- Corte de prenda (fit) — skinny / normal / oversize
ALTER TABLE public.garments
  ADD COLUMN IF NOT EXISTS fit text
    CHECK (fit IS NULL OR fit = ANY (ARRAY['skinny','normal','oversize']::text[]));
