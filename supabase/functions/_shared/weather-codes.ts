/** Mapeo WMO weather_code (Open-Meteo) → condición en español. */
export function wmoCodeToCondition(code: number): string {
  if (code === 0) return "Soleado";
  if (code >= 1 && code <= 3) return "Nublado";
  if (code === 45 || code === 48) return "Nublado";
  if (code >= 51 && code <= 67) return "Lluvioso";
  if (code >= 71 && code <= 77) return "Frío";
  if (code >= 80 && code <= 82) return "Lluvioso";
  if (code >= 85 && code <= 86) return "Frío";
  if (code >= 95) return "Lluvioso";
  return "Nublado";
}
