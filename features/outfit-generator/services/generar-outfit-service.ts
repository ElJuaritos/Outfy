import { supabase } from "@/lib/supabase/client";

import type { Garment } from "@/features/wardrobe/types";

import type { ContextoOutfit, GenerarOutfitResult } from "../types";

const FUNCTION_NAME = "generate-outfit";

/** Invoca Edge Function — Anthropic solo en backend. */
export async function generarOutfit(
  prendas: Garment[],
  contexto: ContextoOutfit,
): Promise<GenerarOutfitResult> {
  const { data, error } = await supabase.functions.invoke<GenerarOutfitResult>(
    FUNCTION_NAME,
    {
      body: {
        prendas: prendas.map((p) => ({
          id: p.id,
          tipo: p.tipo,
          colores: p.colores,
          temporada: p.temporada,
          estilo: p.estilo,
        })),
        contexto,
      },
    },
  );

  if (error) {
    throw new Error(error.message ?? "Error al generar el outfit");
  }

  if (!data?.prendaIds?.length || !data.explicacion) {
    throw new Error("La generación no devolvió un outfit válido");
  }

  return data;
}
