import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/react-query/client";

import { WEATHER_CACHE_TTL_MS, fetchCurrentWeather } from "../services/weather-service";
import type { WeatherSnapshot } from "../types";

/** Clima actual del dispositivo — geolocalización + Open-Meteo vía Edge Function. */
export function useWeather() {
  const query = useQuery({
    queryKey: queryKeys.weather,
    queryFn: fetchCurrentWeather,
    staleTime: WEATHER_CACHE_TTL_MS,
    retry: 1,
  });

  return {
    weather: query.data as WeatherSnapshot | undefined,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
}
