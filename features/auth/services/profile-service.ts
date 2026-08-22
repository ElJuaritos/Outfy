import { supabase } from "@/lib/supabase/client";

import type { SizeOption, StyleOption, ToneOptionId } from "../constants/preferences";

export type UserGender = "mujer" | "hombre";

export type UserProfile = {
  id: string;
  genero: UserGender | null;
  estilos: string[];
  tonosFavoritos: string[];
  talla: SizeOption | null;
  createdAt: string;
  updatedAt: string;
};

export type ProfilePreferencesInput = {
  estilos: StyleOption[];
  tonosFavoritos: ToneOptionId[];
  talla: SizeOption;
};

function mapProfile(data: {
  id: string;
  genero: string | null;
  estilos: string[] | null;
  tonos_favoritos: string[] | null;
  talla: string | null;
  created_at: string;
  updated_at: string;
}): UserProfile {
  return {
    id: data.id,
    genero: data.genero as UserGender | null,
    estilos: data.estilos ?? [],
    tonosFavoritos: data.tonos_favoritos ?? [],
    talla: (data.talla as SizeOption | null) ?? null,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/** ¿El onboarding de preferencias ya se completó? */
export function hasCompletedPreferences(profile: UserProfile | null): boolean {
  return Boolean(profile?.talla);
}

/** Lee o actualiza el perfil del usuario autenticado. */
export const profileService = {
  async getByUserId(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return mapProfile(data);
  },

  async upsertGender(userId: string, genero: UserGender): Promise<UserProfile> {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          genero,
          updated_at: now,
        },
        { onConflict: "id" },
      )
      .select("*")
      .single();

    if (error) throw error;

    return mapProfile(data);
  },

  async upsertPreferences(
    userId: string,
    preferences: ProfilePreferencesInput,
  ): Promise<UserProfile> {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          estilos: preferences.estilos,
          tonos_favoritos: preferences.tonosFavoritos,
          talla: preferences.talla,
          updated_at: now,
        },
        { onConflict: "id" },
      )
      .select("*")
      .single();

    if (error) throw error;

    return mapProfile(data);
  },
};
