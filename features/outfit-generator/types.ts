/** Respuesta de IA al generar un outfit. */
export type GenerarOutfitResult = {
  prendaIds: string[];
  explicacion: string;
};

/** Datos de clima embebidos en el contexto de outfit. */
export type ClimaContexto = {
  temperatureC?: number;
  condition?: string;
  location?: string;
};

/** Contexto para generar un outfit: clima, ocasión y momento del día. */
export type ContextoOutfit = {
  clima: ClimaContexto;
  ocasion?: string;
  hora?: string;
};

/** Preferencias del perfil enviadas a la Edge Function de generación. */
export type OutfitProfilePreferences = {
  estilos: string[];
  tonos_favoritos: string[];
  talla: string | null;
};

/** Entrada individual del historial de feedback para el prompt. */
export type OutfitFeedbackHistoryItem = {
  liked: boolean;
  garmentIds: string[];
  ocasion?: string;
};

/** Resumen compacto del historial de like/dislike para generate-outfit. */
export type OutfitFeedbackSummary = {
  recent: OutfitFeedbackHistoryItem[];
  likedGarmentIds: string[];
  dislikedGarmentIds: string[];
  rejectedCombinations: string[][];
};

/** Input para solicitar generación de outfit. */
export type GenerarOutfitInput = {
  prendas: import("@/features/wardrobe/types").Garment[];
  contexto: ContextoOutfit;
};

/** Outfit persistido — alineado con tabla `outfits` en Supabase. */
export type OutfitGenerado = {
  id?: string;
  userId?: string;
  garmentIds: string[];
  contexto: ContextoOutfit;
  explicacion?: string;
  createdAt?: string;
};

export type { Garment, GarmentInput } from "@/features/wardrobe/types";

/** Alias de dominio en español. */
export type Prenda = import("@/features/wardrobe/types").Garment;
