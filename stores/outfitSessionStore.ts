import { create } from "zustand";

import type { ContextoOutfit } from "@/features/outfit-generator/types";

/** Sesión activa del outfit generado — puente generate → result. */
export type OutfitSession = {
  outfitId: string;
  prendaIds: string[];
  explicacion: string;
  contexto: ContextoOutfit;
};

type OutfitSessionStore = {
  session: OutfitSession | null;
  setSession: (session: OutfitSession) => void;
  clearSession: () => void;
};

export const useOutfitSessionStore = create<OutfitSessionStore>((set) => ({
  session: null,
  setSession: (session) => set({ session }),
  clearSession: () => set({ session: null }),
}));
