import { useMutation } from "@tanstack/react-query";

import { queryKeys } from "@/lib/react-query";

import { generarOutfit } from "../services/generar-outfit-service";
import type { GenerarOutfitInput, GenerarOutfitResult } from "../types";

/** Hook React Query para generar outfit con IA (loading + error). */
export function useGenerarOutfit() {
  const mutation = useMutation({
    mutationKey: queryKeys.generarOutfit,
    mutationFn: ({ prendas, contexto }: GenerarOutfitInput) =>
      generarOutfit(prendas, contexto),
  });

  return {
    generarOutfit: mutation.mutate,
    generarOutfitAsync: mutation.mutateAsync,
    outfit: mutation.data as GenerarOutfitResult | undefined,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
}
