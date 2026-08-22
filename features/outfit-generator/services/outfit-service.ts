import { supabase } from "@/lib/supabase/client";
import type { Json } from "@/lib/supabase/database.types";
import { generateUuid } from "@/lib/utils/id";

import type { ContextoOutfit, OutfitGenerado } from "../types";

type CreateOutfitInput = {
  garmentIds: string[];
  contexto: ContextoOutfit;
  explicacion: string;
};

function parseContexto(raw: unknown): ContextoOutfit {
  if (!raw || typeof raw !== "object") {
    return { clima: {} };
  }

  const record = raw as Record<string, unknown>;
  const clima =
    record.clima && typeof record.clima === "object"
      ? (record.clima as ContextoOutfit["clima"])
      : {};

  return {
    clima,
    ocasion: typeof record.ocasion === "string" ? record.ocasion : undefined,
    hora: typeof record.hora === "string" ? record.hora : undefined,
  };
}

/** Persiste y lee outfits en Supabase (online-only). */
export const outfitService = {
  async create(userId: string, input: CreateOutfitInput, id?: string): Promise<string> {
    const outfitId = id ?? generateUuid();

    const { error } = await supabase.from("outfits").insert({
      id: outfitId,
      user_id: userId,
      garment_ids: input.garmentIds,
      contexto: input.contexto as Json,
      explicacion: input.explicacion,
    });

    if (error) throw error;
    return outfitId;
  },

  /** Carga un outfit existente por ID (RLS: solo del usuario autenticado). */
  async getById(outfitId: string): Promise<OutfitGenerado | null> {
    const { data, error } = await supabase
      .from("outfits")
      .select("id, user_id, garment_ids, contexto, explicacion, created_at")
      .eq("id", outfitId)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      userId: data.user_id,
      garmentIds: data.garment_ids ?? [],
      contexto: parseContexto(data.contexto),
      explicacion: data.explicacion ?? undefined,
      createdAt: data.created_at,
    };
  },
};
