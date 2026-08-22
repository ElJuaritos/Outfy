import { useQuery } from "@tanstack/react-query";

import { useSupabaseUserId } from "@/features/auth/hooks/use-supabase-user-id";
import { queryKeys } from "@/lib/react-query/client";

import { outfitFeedbackService } from "../services/outfit-feedback-service";
import { outfitService } from "../services/outfit-service";

/** Carga un outfit guardado + su feedback de like para la pantalla de detalle. */
export function useOutfitDetail(outfitId: string | undefined) {
  const { userId, isLoading: authLoading } = useSupabaseUserId();

  const query = useQuery({
    queryKey: outfitId
      ? [...queryKeys.outfitDetail(outfitId), userId ?? "anon"]
      : ["outfit-detail", "none"],
    queryFn: async () => {
      const outfit = await outfitService.getById(outfitId!);
      if (!outfit) return null;

      const liked =
        userId != null
          ? await outfitFeedbackService.getLiked(userId, outfitId!)
          : null;

      return { outfit, liked };
    },
    enabled: Boolean(outfitId) && !authLoading,
  });

  return {
    outfit: query.data?.outfit ?? null,
    liked: query.data?.liked ?? null,
    isLoading: authLoading || query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    notFound: Boolean(outfitId) && !query.isLoading && !authLoading && query.data === null,
  };
}
