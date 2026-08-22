import { QueryClient } from "@tanstack/react-query";

/** Cliente React Query — caché en memoria para IA y datos de clóset. */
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
  garments: (userId: string) => ["garments", userId] as const,
  garment: (id: string) => ["garment", id] as const,
  garmentUsage: (userId: string, garmentId: string) =>
    ["garment-usage", userId, garmentId] as const,
  likedOutfits: (userId: string, limit?: number) =>
    limit !== undefined
      ? (["liked-outfits", userId, limit] as const)
      : (["liked-outfits", userId] as const),
  outfitDetail: (outfitId: string) => ["outfit-detail", outfitId] as const,
  profileData: (userId: string) => ["profile-data", userId] as const,
  weather: ["weather"] as const,
};
