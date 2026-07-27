import { supabase } from "@/lib/supabase/client";

import {
  buildGarmentImagePath,
  GARMENT_IMAGES_BUCKET,
} from "../constants";

/** Sube imagen local a Supabase Storage y devuelve URL pública. */
export async function uploadGarmentImage(
  userId: string,
  garmentId: string,
  localUri: string,
  mimeType = "image/jpeg",
): Promise<string> {
  const path = buildGarmentImagePath(userId, garmentId);

  const response = await fetch(localUri);
  const arrayBuffer = await response.arrayBuffer();

  const { error } = await supabase.storage
    .from(GARMENT_IMAGES_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: mimeType,
      upsert: true,
    });

  if (error) {
    throw new Error(error.message ?? "No se pudo subir la imagen");
  }

  const { data } = supabase.storage.from(GARMENT_IMAGES_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Elimina imagen de storage (opcional al borrar prenda). */
export async function deleteGarmentImage(
  userId: string,
  garmentId: string,
): Promise<void> {
  const path = buildGarmentImagePath(userId, garmentId);
  await supabase.storage.from(GARMENT_IMAGES_BUCKET).remove([path]);
}
