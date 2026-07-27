import { powerSyncDb } from "@/lib/powersync";
import { generateUuid } from "@/lib/utils/id";

import type { ContextoOutfit } from "../types";

type CreateOutfitInput = {
  garmentIds: string[];
  contexto: ContextoOutfit;
  explicacion: string;
};

/** Persiste outfits generados en SQLite local (sync Supabase). */
export const outfitService = {
  async create(userId: string, input: CreateOutfitInput, id?: string): Promise<string> {
    const outfitId = id ?? generateUuid();
    const now = new Date().toISOString();

    await powerSyncDb.execute(
      `INSERT INTO outfits
        (id, user_id, garment_ids, contexto, explicacion, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        outfitId,
        userId,
        JSON.stringify(input.garmentIds),
        JSON.stringify(input.contexto),
        input.explicacion,
        now,
      ],
    );

    return outfitId;
  },
};
