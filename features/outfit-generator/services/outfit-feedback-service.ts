import { powerSyncDb } from "@/lib/powersync";
import { generateUuid } from "@/lib/utils/id";

/** Guarda like/dislike en outfit_feedback vía PowerSync. */
export const outfitFeedbackService = {
  async upsert(userId: string, outfitId: string, liked: boolean): Promise<void> {
    const existing = await powerSyncDb.getOptional<{ id: string }>(
      "SELECT id FROM outfit_feedback WHERE outfit_id = ? AND user_id = ?",
      [outfitId, userId],
    );

    if (existing?.id) {
      await powerSyncDb.execute(
        "UPDATE outfit_feedback SET liked = ? WHERE id = ?",
        [liked ? 1 : 0, existing.id],
      );
      return;
    }

    await powerSyncDb.execute(
      `INSERT INTO outfit_feedback
        (id, outfit_id, user_id, liked, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [generateUuid(), outfitId, userId, liked ? 1 : 0, new Date().toISOString()],
    );
  },
};
