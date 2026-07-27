import { create } from "zustand";

/** Estado global mínimo — extender por dominio según crezcan las features. */
type AppStore = {
  isHydrated: boolean;
  setHydrated: (value: boolean) => void;
};

export const useAppStore = create<AppStore>((set) => ({
  isHydrated: false,
  setHydrated: (value) => set({ isHydrated: value }),
}));
