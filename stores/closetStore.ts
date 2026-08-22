import { create } from "zustand";

import type { Garment } from "@/features/wardrobe/types";
import type { ClosetCategoryKey } from "@/features/wardrobe/utils/garment-categories";

/** Filtros de UI del clóset — no persisten datos de prendas. */
export type ClosetFilters = {
  category: ClosetCategoryKey | null;
  color: string | null;
};

type ClosetStore = {
  filters: ClosetFilters;
  selectedGarmentId: string | null;
  setFilters: (partial: Partial<ClosetFilters>) => void;
  resetFilters: () => void;
  selectGarment: (garment: Garment | null) => void;
  clearSelection: () => void;
};

const defaultFilters: ClosetFilters = {
  category: null,
  color: null,
};

/** Estado local de UI del clóset (filtros y selección). */
export const useClosetStore = create<ClosetStore>((set) => ({
  filters: defaultFilters,
  selectedGarmentId: null,

  setFilters: (partial) =>
    set((state) => ({
      filters: { ...state.filters, ...partial },
    })),

  resetFilters: () =>
    set({
      filters: defaultFilters,
    }),

  selectGarment: (garment) =>
    set({
      selectedGarmentId: garment?.id ?? null,
    }),

  clearSelection: () =>
    set({
      selectedGarmentId: null,
    }),
}));

/** Selectores derivados para evitar re-renders innecesarios. */
export const selectClosetFilters = (state: ClosetStore) => state.filters;
export const selectSelectedGarmentId = (state: ClosetStore) =>
  state.selectedGarmentId;
