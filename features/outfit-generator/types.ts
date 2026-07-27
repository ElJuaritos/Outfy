/** Respuesta de IA al generar un outfit. */
export type GenerarOutfitResult = {
  prendaIds: string[];
  explicacion: string;
};

/** Input para solicitar generación de outfit. */
export type GenerarOutfitInput = {
  prendas: import("@/features/wardrobe/types").Garment[];
  contexto: ContextoOutfit;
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
