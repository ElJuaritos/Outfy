import { useQuery } from "@powersync/react-native";
import { useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase/client";

import type { Garment } from "../types";
import { mapGarmentRow } from "../utils/garment-mapper";

/** Todas las prendas del clóset sin filtros de UI — para generación de outfits. */
export function useAllGarments() {
  const [userId, setUserId] = useState<string | null>(null);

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

  const garments = useMemo(
    () => (data ?? []).map(mapGarmentRow),
    [data],
  );

  return {
    garments,
    isLoading: isLoading || userId === null,
    error: error?.message ?? null,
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
