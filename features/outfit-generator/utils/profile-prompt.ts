import { TONE_OPTIONS } from "@/features/auth/constants/preferences";
import type { UserProfile } from "@/features/auth/services/profile-service";

import type { OutfitProfilePreferences } from "../types";

/** Mapea tonos (ids) a etiquetas legibles para el prompt de IA. */
function mapToneIdsToLabels(ids: string[]): string[] {
  return ids.map((id) => TONE_OPTIONS.find((tone) => tone.id === id)?.label ?? id);
}

/** Construye el payload de preferencias del perfil para generate-outfit. */
export function buildOutfitProfilePayload(
  profile: UserProfile | null,
): OutfitProfilePreferences {
  if (!profile) {
    return { estilos: [], tonos_favoritos: [], talla: null };
  }

  return {
    estilos: profile.estilos,
    tonos_favoritos: mapToneIdsToLabels(profile.tonosFavoritos),
    talla: profile.talla,
  };
}
