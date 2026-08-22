import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { useSupabaseUserId } from "@/features/auth/hooks/use-supabase-user-id";
import { queryKeys } from "@/lib/react-query/client";

import { garmentService } from "../services/garment-service";
import type { Garment } from "../types";

/** Todas las prendas del clóset sin filtros de UI — para generación de outfits. */
export function useAllGarments() {
  const { userId, isLoading: authLoading } = useSupabaseUserId();

  const {
    data: garments = [],
    isLoading: queryLoading,
    error,
  } = useQuery({
    queryKey: userId ? queryKeys.garments(userId) : ["garments", "none"],
    queryFn: () => garmentService.listByUser(userId!),
    enabled: Boolean(userId),
  });

  const stableGarments = useMemo(() => garments, [garments]);

  return {
    garments: stableGarments,
    isLoading: authLoading || queryLoading,
    error: error instanceof Error ? error.message : null,
  };
}

/** Resuelve un subconjunto de prendas por IDs. */
export function resolveGarmentsByIds(
  garments: Garment[],
  ids: string[],
): Garment[] {
  const map = new Map(garments.map((g) => [g.id, g]));
  return ids.map((id) => map.get(id)).filter((g): g is Garment => Boolean(g));
}
