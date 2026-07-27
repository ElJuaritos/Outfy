/** Prenda del clóset — espeja fila PowerSync/SQLite `garments`. */
export type Garment = {
  id: string;
  userId: string;
  imageUrl?: string;
  tipo?: string;
  colores: string[];
  temporada?: string;
  estilo?: string;
  createdAt: string;
};

/** Payload para crear o actualizar una prenda localmente. */
export type GarmentInput = {
  imageUrl?: string;
  tipo?: string;
  colores?: string[];
  temporada?: string;
  estilo?: string;
};
