/** Resultado de clasificación visual devuelto por Claude. */
export type ClasificacionPrenda = {
  tipo: string;
  color: string;
  estilo: string;
  temporada: string;
};

/** Alias interno para compatibilidad con hooks existentes. */
export type GarmentClassification = ClasificacionPrenda & {
  colores: string[];
};

export type { Garment, GarmentInput } from "@/features/wardrobe/types";

/** Convierte color singular de IA a array para el modelo Garment. */
export function colorToColores(color: string): string[] {
  return color
    .split(/[,/]| y /i)
    .map((c) => c.trim())
    .filter(Boolean);
}

/** Mapea respuesta de Edge Function al formato del clóset. */
export function mapClasificacionToGarmentFields(
  result: ClasificacionPrenda,
): Pick<GarmentClassification, "tipo" | "colores" | "temporada" | "estilo"> {
  return {
    tipo: result.tipo,
    colores: colorToColores(result.color),
    temporada: result.temporada,
    estilo: result.estilo,
  };
}
