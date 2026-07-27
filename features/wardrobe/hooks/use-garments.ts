import { useQuery } from "@powersync/react-native";
import { useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase/client";
import { useClosetStore, selectClosetFilters } from "@/stores/closetStore";

import { garmentService } from "../services/garment-service";
import type { Garment } from "../types";
import { mapGarmentRow } from "../utils/garment-mapper";

/** Aplica filtros de UI del closetStore sobre la lista local. */
function applyFilters(garments: Garment[], filters: ReturnType<typeof selectClosetFilters>) {
  return garments.filter((garment) => {
    if (filters.tipo && garment.tipo !== filters.tipo) return false;
    if (filters.temporada && garment.temporada !== filters.temporada) return false;
    if (filters.estilo && garment.estilo !== filters.estilo) return false;

    const query = filters.searchQuery.trim().toLowerCase();
    if (!query) return true;

    const haystack = [garment.tipo, garment.temporada, garment.estilo, ...garment.colores]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
}

/** Hook reactivo del clóset — PowerSync + filtros Zustand. */
export function useGarments() {
  const [userId, setUserId] = useState<string | null>(null);
  const filters = useClosetStore(selectClosetFilters);
  const selectedGarmentId = useClosetStore((s) => s.selectedGarmentId);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user.id ?? null);
    });
  }, []);

  const { data, isLoading, error } = useQuery<Record<string, unknown>>(
    userId
      ? "SELECT * FROM garments WHERE user_id = ? ORDER BY created_at DESC"
      : "SELECT * FROM garments WHERE 1 = 0",
    userId ? [userId] : [],
  );

  const garments = useMemo(() => {
    const mapped = (data ?? []).map(mapGarmentRow);
    return applyFilters(mapped, filters);
  }, [data, filters]);

  const selectedGarment = useMemo(
    () => garments.find((g) => g.id === selectedGarmentId) ?? null,
    [garments, selectedGarmentId],
  );

  return {
    garments,
    selectedGarment,
    isLoading: isLoading || userId === null,
    error: error?.message ?? null,
    refresh: garmentService.listByUser,
  };
}
