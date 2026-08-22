import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { useSupabaseUserId } from "@/features/auth/hooks/use-supabase-user-id";
import { queryKeys } from "@/lib/react-query/client";
import { useClosetStore, selectClosetFilters } from "@/stores/closetStore";

import { garmentService } from "../services/garment-service";
import type { Garment } from "../types";
import {
  extractColorOptions,
  filterGarments,
  hasActiveFilters,
} from "../utils/filter-garments";

/** Hook reactivo del clóset — Supabase + filtros Zustand. */
export function useGarments() {
  const { userId, isLoading: authLoading } = useSupabaseUserId();
  const filters = useClosetStore(selectClosetFilters);
  const selectedGarmentId = useClosetStore((s) => s.selectedGarmentId);

  const {
    data: allGarments = [],
    isLoading: queryLoading,
    error,
  } = useQuery({
    queryKey: userId ? queryKeys.garments(userId) : ["garments", "none"],
    queryFn: () => garmentService.listByUser(userId!),
    enabled: Boolean(userId),
  });

  const garments = useMemo(
    () => filterGarments(allGarments, filters),
    [allGarments, filters],
  );

  const colorOptions = useMemo(
    () => extractColorOptions(allGarments),
    [allGarments],
  );

  const selectedGarment = useMemo(
    () => garments.find((g) => g.id === selectedGarmentId) ?? null,
    [garments, selectedGarmentId],
  );

  return {
    garments,
    allGarments,
    totalCount: allGarments.length,
    hasActiveFilters: hasActiveFilters(filters),
    colorOptions,
    selectedGarment,
    isLoading: authLoading || queryLoading,
    error: error instanceof Error ? error.message : null,
    refresh: userId ? () => garmentService.listByUser(userId) : undefined,
  };
}
