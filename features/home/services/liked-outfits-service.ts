import type { ContextoOutfit } from "@/features/outfit-generator/types";
import { supabase } from "@/lib/supabase/client";

export type LikedOutfit = {
  id: string;
  outfitId: string;
  garmentIds: string[];
  contexto: ContextoOutfit;
  explicacion?: string;
  likedAt: string;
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

/** Outfits con like=true del usuario, más recientes primero. */
export const likedOutfitsService = {
  async listByUser(userId: string, limit = 10): Promise<LikedOutfit[]> {
    const { data, error } = await supabase
      .from("outfit_feedback")
      .select(
        `
        id,
        created_at,
        outfit_id,
        outfits (
          id,
          garment_ids,
          contexto,
          explicacion
        )
      `,
      )
      .eq("user_id", userId)
      .eq("liked", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;

    type FeedbackRow = {
      id: string;
      created_at: string;
      outfit_id: string;
      outfits: {
        id: string;
        garment_ids: string[];
        contexto: unknown;
        explicacion: string | null;
      } | null;
    };

    const items: LikedOutfit[] = [];

    for (const row of (data ?? []) as FeedbackRow[]) {
      const outfit = row.outfits;
      if (!outfit) continue;

      items.push({
        id: row.id,
        outfitId: outfit.id,
        garmentIds: outfit.garment_ids ?? [],
        contexto: parseContexto(outfit.contexto),
        explicacion: outfit.explicacion ?? undefined,
        likedAt: row.created_at,
      });
    }

    return items;
  },
};
