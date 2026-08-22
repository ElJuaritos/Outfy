import type { Garment } from "../types";

export type ClosetCategoryKey = "tops" | "bottoms" | "calzado" | "accesorios";

export const CLOSET_CATEGORY_LABELS: Record<ClosetCategoryKey, string> = {
  tops: "Tops",
  bottoms: "Bottoms",
  calzado: "Calzado",
  accesorios: "Accesorios",
};

const TOP_KEYWORDS = [
  "camisa",
  "blusa",
  "top",
  "sueter",
  "suéter",
  "chaqueta",
  "abrigo",
  "vest",
  "crop",
  "playera",
  "remera",
  "chaleco",
];

const BOTTOM_KEYWORDS = [
  "pantalon",
  "pantalón",
  "falda",
  "short",
  "bermuda",
  "jean",
  "jeans",
  "legging",
];

const SHOE_KEYWORDS = [
  "zapato",
  "zapatilla",
  "bota",
  "sandalia",
  "mocasin",
  "mocasín",
  "calzado",
];

const ACCESSORY_KEYWORDS = [
  "bolso",
  "cartera",
  "cinturon",
  "cinturón",
  "gorra",
  "sombrero",
  "accesorio",
  "collar",
  "bufanda",
  "gafas",
  "reloj",
  "pañuelo",
];

function matchesTipo(tipo: string, keywords: string[]): boolean {
  return keywords.some((keyword) => tipo.includes(keyword));
}

/** Clasifica una prenda en categoría de clóset para resúmenes UI. */
export function categorizeGarment(garment: Garment): ClosetCategoryKey {
  const tipo = garment.tipo?.toLowerCase().trim() ?? "";

  if (matchesTipo(tipo, TOP_KEYWORDS)) return "tops";
  if (matchesTipo(tipo, BOTTOM_KEYWORDS)) return "bottoms";
  if (matchesTipo(tipo, SHOE_KEYWORDS)) return "calzado";
  if (matchesTipo(tipo, ACCESSORY_KEYWORDS)) return "accesorios";

  return "accesorios";
}

/** Cuenta prendas por categoría del clóset. */
export function countGarmentsByCategory(
  garments: Garment[],
): Record<ClosetCategoryKey, number> {
  return garments.reduce(
    (acc, garment) => {
      const key = categorizeGarment(garment);
      acc[key] += 1;
      return acc;
    },
    { tops: 0, bottoms: 0, calzado: 0, accesorios: 0 },
  );
}

export { TOP_KEYWORDS, BOTTOM_KEYWORDS, SHOE_KEYWORDS };
