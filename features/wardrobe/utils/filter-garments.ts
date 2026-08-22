import type { ClosetFilters } from "@/stores/closetStore";
import type { Garment } from "../types";
import {
  categorizeGarment,
  type ClosetCategoryKey,
} from "./garment-categories";

const MAX_COLOR_OPTIONS = 12;

/** Indica si hay algún filtro activo. */
export function hasActiveFilters(filters: ClosetFilters): boolean {
  return filters.category !== null || filters.color !== null;
}

/** Extrae colores únicos del clóset para chips de filtro. */
export function extractColorOptions(garments: Garment[]): string[] {
  const seen = new Map<string, string>();

  for (const garment of garments) {
    for (const color of garment.colores ?? []) {
      const trimmed = color.trim();
      if (!trimmed) continue;

      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, trimmed);
      }
    }
  }

  return Array.from(seen.values())
    .sort((a, b) => a.localeCompare(b, "es"))
    .slice(0, MAX_COLOR_OPTIONS);
}

/** Filtra prendas por categoría y color en memoria. */
export function filterGarments(
  garments: Garment[],
  filters: ClosetFilters,
): Garment[] {
  return garments.filter((garment) => {
    if (filters.category) {
      const category = categorizeGarment(garment);
      if (category !== filters.category) return false;
    }

    if (filters.color) {
      const target = filters.color.toLowerCase().trim();
      const matches = (garment.colores ?? []).some(
        (color) => color.toLowerCase().trim() === target,
      );
      if (!matches) return false;
    }

    return true;
  });
}

/** Mensaje contextual cuando no hay resultados de filtro. */
export function getFilterEmptyMessage(filters: ClosetFilters): string {
  if (filters.category && filters.color) {
    return "Sin prendas con este color en la categoría seleccionada.";
  }
  if (filters.category) {
    return "Sin prendas en esta categoría.";
  }
  if (filters.color) {
    return "Sin prendas con este color.";
  }
  return "Sin resultados para este filtro.";
}

export type { ClosetCategoryKey };
