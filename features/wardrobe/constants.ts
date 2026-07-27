/** Constantes del clóset / guardarropa. */
export const WARDROBE_PAGE_SIZE = 20;

export const GARMENT_IMAGES_BUCKET = "garment-images";

/** Construye la ruta de storage: {userId}/{garmentId}.jpg */
export function buildGarmentImagePath(userId: string, garmentId: string): string {
  return `${userId}/${garmentId}.jpg`;
}
