import {
  AbstractPowerSyncDatabase,
  CrudEntry,
  PowerSyncBackendConnector,
  UpdateType,
} from "@powersync/react-native";

import { supabase } from "@/lib/supabase/client";

import {
  FATAL_UPLOAD_ERROR_CODES,
  normalizeUploadRecord,
} from "./upload-utils";

const powerSyncUrl = process.env.EXPO_PUBLIC_POWERSYNC_URL;

/** Conector Supabase ↔ PowerSync: JWT de sesión + upload de CRUD local. */
export class SupabasePowerSyncConnector implements PowerSyncBackendConnector {
  async fetchCredentials() {
    if (!powerSyncUrl) {
      throw new Error("Falta EXPO_PUBLIC_POWERSYNC_URL en el entorno.");
    }

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) throw error;
    if (!session) {
      throw new Error("Sin sesión Supabase — ejecutar ensureAnonymousSession().");
    }

    return {
      endpoint: powerSyncUrl,
      token: session.access_token,
    };
  }

  async uploadData(database: AbstractPowerSyncDatabase): Promise<void> {
    const transaction = await database.getNextCrudTransaction();
    if (!transaction) return;

    let lastOp: CrudEntry | null = null;

    try {
      for (const op of transaction.crud) {
        lastOp = op;
        const payload = normalizeUploadRecord(
          op.table,
          { ...op.opData, id: op.id },
        );

        const table = supabase.from(
          op.table as "garments" | "outfits" | "outfit_feedback",
        );
        let error: { code?: string; message: string } | null = null;

        switch (op.op) {
          case UpdateType.PUT: {
            const result = await table.upsert(payload as never);
            error = result.error;
            break;
          }
          case UpdateType.PATCH: {
            const { id, ...patch } = payload;
            const result = await table.update(patch as never).eq("id", String(id));
            error = result.error;
            break;
          }
          case UpdateType.DELETE: {
            const result = await table.delete().eq("id", op.id);
            error = result.error;
            break;
          }
        }

        if (error) throw error;
      }

      await transaction.complete();
    } catch (error: unknown) {
      const code =
        error && typeof error === "object" && "code" in error
          ? String((error as { code?: string }).code)
          : "";

      if (FATAL_UPLOAD_ERROR_CODES.some((regex) => regex.test(code))) {
        console.error("[PowerSync] Error fatal — descartando transacción:", lastOp, error);
        await transaction.complete();
        return;
      }

      throw error;
    }
  }
}
