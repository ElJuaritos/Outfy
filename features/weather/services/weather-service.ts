import { supabase } from "@/lib/supabase/client";

import { WEATHER_CACHE_TTL_MS } from "../constants";
import type { WeatherSnapshot } from "../types";
import {
  getCurrentCoordinates,
  resolveLocationName,
} from "./location-service";

const FUNCTION_NAME = "get-weather";

type WeatherApiResponse = {
  temperatureC: number;
  condition: string;
};

/** Obtiene clima actual vía geolocalización + Edge Function (Open-Meteo). */
export async function fetchCurrentWeather(): Promise<WeatherSnapshot> {
  const { latitude, longitude } = await getCurrentCoordinates();

  const { data, error } = await supabase.functions.invoke<WeatherApiResponse>(
    FUNCTION_NAME,
    {
      body: { latitude, longitude },
    },
  );

  if (error) {
    throw new Error(error.message ?? "Error al consultar el clima");
  }

  if (!data?.condition || typeof data.temperatureC !== "number") {
    throw new Error("Respuesta de clima inválida");
  }

  const location = await resolveLocationName(latitude, longitude);

  return {
    temperatureC: data.temperatureC,
    condition: data.condition,
    location,
  };
}

export { WEATHER_CACHE_TTL_MS };
