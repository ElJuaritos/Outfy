/** Opciones de contexto para generación de outfits. */
export const CLIMA_OPTIONS = [
  "Soleado",
  "Nublado",
  "Lluvioso",
  "Frío",
  "Caluroso",
] as const;

export const OCASION_OPTIONS = [
  "Casual",
  "Trabajo",
  "Cita",
  "Deporte",
  "Formal",
] as const;

export const HORA_OPTIONS = ["Mañana", "Tarde", "Noche"] as const;

export type ClimaOption = (typeof CLIMA_OPTIONS)[number];
export type OcasionOption = (typeof OCASION_OPTIONS)[number];
export type HoraOption = (typeof HORA_OPTIONS)[number];

export const OUTFIT_GENERATION_TIMEOUT_MS = 30_000;

export const MIN_GARMENTS_TO_GENERATE = 2;

/** Cuántos feedbacks recientes enviar al prompt de generación. */
export const FEEDBACK_HISTORY_LIMIT = 10;
