export type { ClimaContexto, ContextoOutfit, OutfitGenerado } from "@/features/outfit-generator/types";

/** Snapshot de clima — compatible con ContextoOutfit.clima. */
export type WeatherSnapshot = {
  temperatureC: number;
  condition: string;
  location: string;
};
