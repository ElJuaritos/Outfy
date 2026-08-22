/** Constantes del clóset / guardarropa. */
export const WARDROBE_PAGE_SIZE = 20;

export const GARMENT_IMAGES_BUCKET = "garment-images";

/** Opciones de corte (fit) al agregar/editar prenda. */
export const FIT_OPTIONS = [
  { id: "skinny", label: "Skinny" },
  { id: "normal", label: "Normal" },
  { id: "oversize", label: "Oversize" },
] as const;

/** Construye la ruta de storage: {userId}/{garmentId}.jpg */
export function buildGarmentImagePath(userId: string, garmentId: string): string {
  return `${userId}/${garmentId}.jpg`;
}
