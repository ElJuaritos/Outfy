import type { OutfitFeedbackHistoryItem, OutfitFeedbackSummary } from "../types";

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)];
}

function combinationKey(garmentIds: string[]): string {
  return [...garmentIds].sort().join("|");
}

/** Resume el historial de feedback para incluirlo en el prompt de IA. */
export function buildOutfitFeedbackSummary(
  history: OutfitFeedbackHistoryItem[],
): OutfitFeedbackSummary {
  const likedGarmentIds: string[] = [];
  const dislikedGarmentIds: string[] = [];
  const rejectedCombinations: string[][] = [];
  const seenRejected = new Set<string>();

  for (const entry of history) {
    if (entry.liked) {
      likedGarmentIds.push(...entry.garmentIds);
      continue;
    }

    dislikedGarmentIds.push(...entry.garmentIds);

    const key = combinationKey(entry.garmentIds);
    if (!seenRejected.has(key)) {
      seenRejected.add(key);
      rejectedCombinations.push([...entry.garmentIds].sort());
    }
  }

  return {
    recent: history,
    likedGarmentIds: uniqueIds(likedGarmentIds),
    dislikedGarmentIds: uniqueIds(dislikedGarmentIds),
    rejectedCombinations,
  };
}
