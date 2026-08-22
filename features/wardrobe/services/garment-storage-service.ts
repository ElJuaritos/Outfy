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

  let response: Response;
  try {
    response = await fetch(localUri);
  } catch {
    throw new Error("No se pudo leer la imagen del dispositivo.");
  }

  if (!response.ok) {
    throw new Error("La imagen ya no está disponible. Elige otra foto.");
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength === 0) {
    throw new Error("La imagen está vacía o corrupta.");
  }

  const { error } = await supabase.storage
    .from(GARMENT_IMAGES_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: mimeType,
      upsert: true,
    });

  if (error) {
    throw new Error(
      error.message?.includes("network")
        ? "Sin conexión. Revisa tu internet e inténtalo de nuevo."
        : (error.message ?? "No se pudo subir la imagen"),
    );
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
