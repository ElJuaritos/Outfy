import type { FIT_OPTIONS } from "./constants";

export type GarmentFit = (typeof FIT_OPTIONS)[number]["id"];

/** Prenda del clóset — espeja fila Supabase `garments`. */
export type Garment = {
  id: string;
  userId: string;
  imageUrl?: string;
  tipo?: string;
  colores: string[];
  temporada?: string;
  estilo?: string;
  fit?: GarmentFit;
  createdAt: string;
};

/** Payload para crear o actualizar una prenda. */
export type GarmentInput = {
  imageUrl?: string;
  tipo?: string;
  colores?: string[];
  temporada?: string;
  estilo?: string;
  fit?: GarmentFit;
};
