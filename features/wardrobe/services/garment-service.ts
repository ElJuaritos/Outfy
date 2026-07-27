import { powerSyncDb } from "@/lib/powersync";
import { generateUuid } from "@/lib/utils/id";

import type { Garment, GarmentInput } from "../types";
import { mapGarmentRow } from "../utils/garment-mapper";

/** CRUD de prendas sobre SQLite local (sync automático con Supabase). */
export const garmentService = {
  async listByUser(userId: string): Promise<Garment[]> {
    const rows = await powerSyncDb.getAll<Record<string, unknown>>(
      "SELECT * FROM garments WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
    );
    return rows.map(mapGarmentRow);
  },

  async create(
    userId: string,
    input: GarmentInput,
    options?: { id?: string },
  ): Promise<string> {
    const id = options?.id ?? generateUuid();
    const now = new Date().toISOString();

    await powerSyncDb.execute(
      `INSERT INTO garments
        (id, user_id, image_url, tipo, colores, temporada, estilo, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        input.imageUrl ?? null,
        input.tipo ?? null,
        JSON.stringify(input.colores ?? []),
        input.temporada ?? null,
        input.estilo ?? null,
        now,
      ],
    );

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
    }>,
  ): Promise<void> {
    const sets: string[] = [];
    const values: unknown[] = [];

    if ("imageUrl" in patch) {
      sets.push("image_url = ?");
      values.push(patch.imageUrl);
    }
    if ("tipo" in patch) {
      sets.push("tipo = ?");
      values.push(patch.tipo);
    }
    if ("colores" in patch) {
      sets.push("colores = ?");
      values.push(JSON.stringify(patch.colores ?? []));
    }
    if ("temporada" in patch) {
      sets.push("temporada = ?");
      values.push(patch.temporada);
    }
    if ("estilo" in patch) {
      sets.push("estilo = ?");
      values.push(patch.estilo);
    }

    if (sets.length === 0) return;

    values.push(id);
    await powerSyncDb.execute(
      `UPDATE garments SET ${sets.join(", ")} WHERE id = ?`,
      values,
    );
  },

  async remove(id: string): Promise<void> {
    await powerSyncDb.execute("DELETE FROM garments WHERE id = ?", [id]);
  },
};
