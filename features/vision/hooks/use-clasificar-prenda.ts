import { useMutation } from "@tanstack/react-query";

import { queryKeys } from "@/lib/react-query";

import { clasificarPrenda } from "../services/clasificar-prenda-service";
import type { ClasificacionPrenda } from "../types";

type ClasificarVariables = {
  imagenBase64: string;
  mediaType?: string;
};

/** Hook React Query para clasificar prenda con IA (loading + error). */
export function useClasificarPrenda() {
  const mutation = useMutation({
    mutationKey: queryKeys.clasificarPrenda,
    mutationFn: ({ imagenBase64, mediaType }: ClasificarVariables) =>
      clasificarPrenda(imagenBase64, mediaType),
  });

  return {
    clasificarPrenda: mutation.mutate,
    clasificarPrendaAsync: mutation.mutateAsync,
    classification: mutation.data as ClasificacionPrenda | undefined,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
}
