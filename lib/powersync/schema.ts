import { column, Schema, Table } from "@powersync/react-native";

/** Espejo local SQLite del esquema Supabase (sin columna id — la crea PowerSync). */
const garments = new Table(
  {
    user_id: column.text,
    image_url: column.text,
    tipo: column.text,
    colores: column.text,
    temporada: column.text,
    estilo: column.text,
    created_at: column.text,
  },
  { indexes: { user: ["user_id"] } },
);

const outfits = new Table(
  {
    user_id: column.text,
    garment_ids: column.text,
    contexto: column.text,
    explicacion: column.text,
    created_at: column.text,
  },
  { indexes: { user: ["user_id"] } },
);

const outfitFeedback = new Table(
  {
    outfit_id: column.text,
    user_id: column.text,
    liked: column.integer,
    created_at: column.text,
  },
  { indexes: { outfit: ["outfit_id"], user: ["user_id"] } },
);

export const powerSyncSchema = new Schema({
  garments,
  outfits,
  outfit_feedback: outfitFeedback,
});

export type PowerSyncDatabaseTypes = (typeof powerSyncSchema)["types"];
export type LocalGarment = PowerSyncDatabaseTypes["garments"];
export type LocalOutfit = PowerSyncDatabaseTypes["outfits"];
export type LocalOutfitFeedback = PowerSyncDatabaseTypes["outfit_feedback"];
