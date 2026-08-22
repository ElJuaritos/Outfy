import { profileService } from "@/features/auth/services/profile-service";
import { supabase } from "@/lib/supabase/client";

export type ProfileStats = {
  garmentCount: number;
  likedOutfitCount: number;
  activeDays: number;
};

function daysSince(isoDate: string): number {
  const start = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, days + 1);
}

/** Estadísticas del perfil — prendas, outfits guardados y días activa. */
export const profileStatsService = {
  async getByUserId(userId: string): Promise<ProfileStats> {
    const [garmentsResult, outfitsResult, profile] = await Promise.all([
      supabase
        .from("garments")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId),
      supabase
        .from("outfit_feedback")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("liked", true),
      profileService.getByUserId(userId),
    ]);

    if (garmentsResult.error) throw garmentsResult.error;
    if (outfitsResult.error) throw outfitsResult.error;

    const activeSince = profile?.createdAt ?? new Date().toISOString();

    return {
      garmentCount: garmentsResult.count ?? 0,
      likedOutfitCount: outfitsResult.count ?? 0,
      activeDays: daysSince(activeSince),
    };
  },
};
