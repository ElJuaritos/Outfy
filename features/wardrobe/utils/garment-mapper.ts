import type { GarmentFit } from "../types";

/** Mapea fila Supabase/SQLite a tipo de dominio Garment. */
export function mapGarmentRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    tipo: row.tipo ? String(row.tipo) : undefined,
    colores: parseColores(row.colores),
    temporada: row.temporada ? String(row.temporada) : undefined,
    estilo: row.estilo ? String(row.estilo) : undefined,
    fit: row.fit ? (String(row.fit) as GarmentFit) : undefined,
    createdAt: String(row.created_at ?? ""),
  };
}

/** Parsea colores desde JSON string o array SQLite. */
export function parseColores(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}
