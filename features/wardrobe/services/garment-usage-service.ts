import { supabase } from "@/lib/supabase/client";

export type GarmentUsageStats = {
  likedOutfitCount: number;
  lastUsedAt: string | null;
};

/** Uso de prenda en outfits guardados con like. */
export const garmentUsageService = {
  async getLikedUsageStats(
    userId: string,
    garmentId: string,
  ): Promise<GarmentUsageStats> {
    const { data, error } = await supabase
      .from("outfit_feedback")
      .select(
        `
        created_at,
        outfits!inner (
          garment_ids,
          user_id
        )
      `,
      )
      .eq("user_id", userId)
      .eq("liked", true)
      .eq("outfits.user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    type UsageRow = {
      created_at: string;
      outfits: {
        garment_ids: string[];
        user_id: string;
      };
    };

    const matches = ((data ?? []) as UsageRow[]).filter((row) =>
      row.outfits.garment_ids?.includes(garmentId),
    );

    return {
      likedOutfitCount: matches.length,
      lastUsedAt: matches[0]?.created_at ?? null,
    };
  },
};
