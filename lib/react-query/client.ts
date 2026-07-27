import { QueryClient } from "@tanstack/react-query";

/** Cliente React Query — caché en memoria para llamadas IA (no datos de clóset). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
    mutations: {
      retry: 0,
    },
  },
});

/** Keys centralizadas para invalidación consistente. */
export const queryKeys = {
  clasificarPrenda: ["ai", "clasificar-prenda"] as const,
  generarOutfit: ["ai", "generar-outfit"] as const,
};
