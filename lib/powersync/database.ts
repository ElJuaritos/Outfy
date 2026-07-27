import { PowerSyncDatabase } from "@powersync/react-native";

import { SupabasePowerSyncConnector } from "./connector";
import { powerSyncSchema } from "./schema";

/** Instancia SQLite local sincronizada con Supabase vía PowerSync. */
export const powerSyncDb = new PowerSyncDatabase({
  schema: powerSyncSchema,
  database: {
    dbFilename: "outfy-powersync.db",
  },
});

let connectPromise: Promise<void> | null = null;

/** Conecta PowerSync una sola vez (idempotente). */
export async function connectPowerSync(): Promise<void> {
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    await powerSyncDb.connect(new SupabasePowerSyncConnector());
  })();

  return connectPromise;
}

/** Desconecta y limpia la base local (p. ej. al cerrar sesión). */
export async function disconnectPowerSync(): Promise<void> {
  await powerSyncDb.disconnectAndClear();
  connectPromise = null;
}

/** Estado de conexión actual de PowerSync. */
export function getPowerSyncStatus() {
  return powerSyncDb.currentStatus;
}
