-- Bucket de fotos de prendas — path: {user_id}/{garment_id}.jpg
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'garment-images',
  'garment-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "garment_images_select_own"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'garment-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "garment_images_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'garment-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "garment_images_update_own"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'garment-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "garment_images_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'garment-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
