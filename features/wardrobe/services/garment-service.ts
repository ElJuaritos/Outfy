import { supabase } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import { generateUuid } from "@/lib/utils/id";

import type { Garment, GarmentInput } from "../types";
import { mapGarmentRow } from "../utils/garment-mapper";

/** CRUD de prendas vía Supabase (online-only). */
export const garmentService = {
  async listByUser(userId: string): Promise<Garment[]> {
    const { data, error } = await supabase
      .from("garments")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((row) => mapGarmentRow(row as Record<string, unknown>));
  },

  async getById(id: string): Promise<Garment | null> {
    const { data, error } = await supabase
      .from("garments")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return mapGarmentRow(data as Record<string, unknown>);
  },

  async create(
    userId: string,
    input: GarmentInput,
    options?: { id?: string },
  ): Promise<string> {
    const id = options?.id ?? generateUuid();

    const { error } = await supabase.from("garments").insert({
      id,
      user_id: userId,
      image_url: input.imageUrl ?? null,
      tipo: input.tipo ?? null,
      colores: input.colores ?? [],
      temporada: input.temporada ?? null,
      estilo: input.estilo ?? null,
      fit: input.fit ?? null,
    });

    if (error) throw error;
    return id;
  },

  async update(
    id: string,
    patch: Partial<{
      imageUrl: string | null;
      tipo: string | null;
      colores: string[];
      temporada: string | null;
      estilo: string | null;
      fit: import("../types").GarmentFit | null;
    }>,
  ): Promise<void> {
    const payload: Database["public"]["Tables"]["garments"]["Update"] = {};

    if ("imageUrl" in patch) payload.image_url = patch.imageUrl;
    if ("tipo" in patch) payload.tipo = patch.tipo;
    if ("colores" in patch) payload.colores = patch.colores ?? [];
    if ("temporada" in patch) payload.temporada = patch.temporada;
    if ("estilo" in patch) payload.estilo = patch.estilo;
    if ("fit" in patch) payload.fit = patch.fit;

    if (Object.keys(payload).length === 0) return;

    const { error } = await supabase.from("garments").update(payload).eq("id", id);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("garments").delete().eq("id", id);
    if (error) throw error;
  },
};
