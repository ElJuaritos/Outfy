import type { ClimaOption } from "@/features/outfit-generator/constants";

import type { WeatherSnapshot } from "../types";

/** Etiqueta compacta para UI: "Nublado · 18°C". */
export function formatWeatherLabel(weather: WeatherSnapshot): string {
  return `${weather.condition} · ${Math.round(weather.temperatureC)}°C`;
}

/** Mapea snapshot de clima a opción de chip del generador. */
export function mapWeatherToClimaOption(weather: WeatherSnapshot): ClimaOption {
  const condition = weather.condition.toLowerCase();

  if (condition.includes("lluv")) return "Lluvioso";
  if (condition.includes("sole")) return "Soleado";
  if (condition.includes("nubl")) return "Nublado";
  if (condition.includes("frí") || condition.includes("fri")) return "Frío";
  if (condition.includes("calor")) return "Caluroso";

  if (weather.temperatureC <= 12) return "Frío";
  if (weather.temperatureC >= 28) return "Caluroso";
  if (weather.temperatureC >= 22) return "Soleado";

  return "Nublado";
}
