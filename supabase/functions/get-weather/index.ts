import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { wmoCodeToCondition } from "../_shared/weather-codes.ts";

type WeatherRequest = {
  latitude?: number;
  longitude?: number;
};

type WeatherResponse = {
  temperatureC: number;
  condition: string;
};

/** Consulta Open-Meteo (sin API key) para clima actual por coordenadas. */
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return errorResponse("Método no permitido", 405);
  }

  try {
    const body = (await req.json()) as WeatherRequest;
    const latitude = body.latitude;
    const longitude = body.longitude;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return errorResponse("latitude y longitude son requeridos", 400);
    }

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set("current", "temperature_2m,weather_code");
    url.searchParams.set("timezone", "auto");

    const response = await fetch(url.toString());
    if (!response.ok) {
      return errorResponse(`Open-Meteo HTTP ${response.status}`, 502);
    }

    const payload = await response.json();
    const current = payload.current as {
      temperature_2m?: number;
      weather_code?: number;
    };

    if (typeof current?.temperature_2m !== "number") {
      return errorResponse("Respuesta de clima inválida", 502);
    }

    const result: WeatherResponse = {
      temperatureC: current.temperature_2m,
      condition: wmoCodeToCondition(current.weather_code ?? 0),
    };

    return jsonResponse(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al obtener clima";
    return errorResponse(message, 500);
  }
});
