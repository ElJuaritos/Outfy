import { useQuery } from "@tanstack/react-query";

import { useSupabaseUserId } from "@/features/auth/hooks/use-supabase-user-id";
import { queryKeys } from "@/lib/react-query/client";

import { LIKED_OUTFITS_HOME_LIMIT } from "../constants";
import { likedOutfitsService } from "../services/liked-outfits-service";

type UseLikedOutfitsOptions = {
  limit?: number;
};

/** Outfits guardados con like — carrusel Home o listado completo en Guardado. */
export function useLikedOutfits(options?: UseLikedOutfitsOptions) {
  const limit = options?.limit ?? LIKED_OUTFITS_HOME_LIMIT;
  const { userId, isLoading: authLoading } = useSupabaseUserId();

  const query = useQuery({
    queryKey: userId
      ? queryKeys.likedOutfits(userId, limit)
      : ["liked-outfits", "none", limit],
    queryFn: () => likedOutfitsService.listByUser(userId!, limit),
    enabled: Boolean(userId),
  });

  return {
    outfits: query.data ?? [],
    isLoading: authLoading || query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
  };
}
