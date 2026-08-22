import { supabase } from "@/lib/supabase/client";

import { FEEDBACK_HISTORY_LIMIT } from "../constants";
import type { OutfitFeedbackHistoryItem } from "../types";

function parseOcasion(contexto: unknown): string | undefined {
  if (!contexto || typeof contexto !== "object") return undefined;

  const ocasion = (contexto as Record<string, unknown>).ocasion;
  return typeof ocasion === "string" ? ocasion : undefined;
}

/** Últimos feedbacks del usuario con las prendas del outfit asociado. */
export const outfitFeedbackHistoryService = {
  async listRecentByUser(
    userId: string,
    limit = FEEDBACK_HISTORY_LIMIT,
  ): Promise<OutfitFeedbackHistoryItem[]> {
    const { data, error } = await supabase
      .from("outfit_feedback")
      .select(
        `
        liked,
        outfits (
          garment_ids,
          contexto
        )
      `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;

    type FeedbackRow = {
      liked: boolean;
      outfits: {
        garment_ids: string[];
        contexto: unknown;
      } | null;
    };

    const items: OutfitFeedbackHistoryItem[] = [];

    for (const row of (data ?? []) as FeedbackRow[]) {
      const outfit = row.outfits;
      if (!outfit?.garment_ids?.length) continue;

      items.push({
        liked: row.liked,
        garmentIds: outfit.garment_ids,
        ocasion: parseOcasion(outfit.contexto),
      });
    }

    return items;
  },
};
