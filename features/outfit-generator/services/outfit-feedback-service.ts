import { supabase } from "@/lib/supabase/client";

/** Guarda y lee like/dislike en outfit_feedback vía Supabase. */
export const outfitFeedbackService = {
  async upsert(userId: string, outfitId: string, liked: boolean): Promise<void> {
    const { error } = await supabase.from("outfit_feedback").upsert(
      {
        outfit_id: outfitId,
        user_id: userId,
        liked,
      },
      { onConflict: "outfit_id,user_id" },
    );

    if (error) throw error;
  },

  /** Feedback del usuario para un outfit, o null si aún no valoró. */
  async getLiked(
    userId: string,
    outfitId: string,
  ): Promise<boolean | null> {
    const { data, error } = await supabase
      .from("outfit_feedback")
      .select("liked")
      .eq("user_id", userId)
      .eq("outfit_id", outfitId)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return data.liked;
  },
};
