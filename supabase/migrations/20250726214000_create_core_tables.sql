-- Tablas core de Outfy: garments, outfits, outfit_feedback
-- Proyecto Supabase: user-supabase_outfy (eprfaagxbrnnztuahveg)

-- ---------------------------------------------------------------------------
-- garments
-- ---------------------------------------------------------------------------
CREATE TABLE public.garments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  image_url   text,
  tipo        text,
  colores     text[] NOT NULL DEFAULT '{}',
  temporada   text,
  estilo      text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX garments_user_id_idx ON public.garments (user_id);

ALTER TABLE public.garments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "garments_select_own"
  ON public.garments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "garments_insert_own"
  ON public.garments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "garments_update_own"
  ON public.garments FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "garments_delete_own"
  ON public.garments FOR DELETE
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- outfits
-- ---------------------------------------------------------------------------
CREATE TABLE public.outfits (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  garment_ids  uuid[] NOT NULL DEFAULT '{}',
  contexto     jsonb NOT NULL DEFAULT '{}',
  explicacion  text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX outfits_user_id_idx ON public.outfits (user_id);

ALTER TABLE public.outfits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "outfits_select_own"
  ON public.outfits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "outfits_insert_own"
  ON public.outfits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "outfits_update_own"
  ON public.outfits FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "outfits_delete_own"
  ON public.outfits FOR DELETE
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- outfit_feedback
-- ---------------------------------------------------------------------------
CREATE TABLE public.outfit_feedback (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  outfit_id  uuid NOT NULL REFERENCES public.outfits (id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  liked      boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT outfit_feedback_unique_per_user UNIQUE (outfit_id, user_id)
);

CREATE INDEX outfit_feedback_outfit_id_idx ON public.outfit_feedback (outfit_id);
CREATE INDEX outfit_feedback_user_id_idx ON public.outfit_feedback (user_id);

ALTER TABLE public.outfit_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "outfit_feedback_select_own"
  ON public.outfit_feedback FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "outfit_feedback_insert_own"
  ON public.outfit_feedback FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "outfit_feedback_update_own"
  ON public.outfit_feedback FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.outfits o
      WHERE o.id = outfit_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "outfit_feedback_delete_own"
  ON public.outfit_feedback FOR DELETE
  USING (auth.uid() = user_id);
