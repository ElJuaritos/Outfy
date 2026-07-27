import { supabase } from "@/lib/supabase/client";

import type { ClasificacionPrenda } from "../types";

const FUNCTION_NAME = "classify-garment";

type ClassifyFunctionBody = {
  imagenBase64: string;
  mediaType?: string;
};

/** Invoca Edge Function — nunca llama Anthropic desde el cliente. */
export async function clasificarPrenda(
  imagenBase64: string,
  mediaType = "image/jpeg",
): Promise<ClasificacionPrenda> {
  const body: ClassifyFunctionBody = {
    imagenBase64: imagenBase64.replace(/^data:image\/\w+;base64,/, ""),
    mediaType,
  };

  const { data, error } = await supabase.functions.invoke<ClasificacionPrenda>(
    FUNCTION_NAME,
    { body },
  );

  if (error) {
    throw new Error(error.message ?? "Error al clasificar la prenda");
  }

  if (!data?.tipo || !data?.color) {
    throw new Error("La clasificación no devolvió resultados válidos");
  }

  return data;
}
