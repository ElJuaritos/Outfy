import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import {
  callAnthropicMessages,
  parseJsonFromClaude,
} from "../_shared/anthropic.ts";
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";

type PrendaInput = {
  id: string;
  tipo?: string;
  colores?: string[];
  temporada?: string;
  estilo?: string;
};

type ContextoInput = {
  clima?: {
    temperatureC?: number;
    condition?: string;
    location?: string;
  };
  ocasion?: string;
  hora?: string;
};

type GenerateRequest = {
  prendas?: PrendaInput[];
  contexto?: ContextoInput;
};

type GenerateResponse = {
  prendaIds: string[];
  explicacion: string;
};

function buildOutfitPrompt(prendas: PrendaInput[], contexto: ContextoInput): string {
  const catalog = prendas.map((p) =>
    JSON.stringify({
      id: p.id,
      tipo: p.tipo ?? "desconocido",
      colores: p.colores ?? [],
      temporada: p.temporada ?? "",
      estilo: p.estilo ?? "",
    }),
  );

  return `Eres un estilista personal. Arma UN outfit coherente usando SOLO prendas del catálogo.

Catálogo (array JSON):
[${catalog.join(",")}]

Contexto:
${JSON.stringify(contexto)}

Reglas:
- Usa únicamente IDs existentes en el catálogo.
- Incluye entre 2 y 6 prendas si hay suficientes.
- La explicación debe ser breve (1-3 frases) en español.

Responde ÚNICAMENTE con JSON válido, sin markdown:
{"prendaIds":["id1","id2"],"explicacion":"..."}`;
}

function validateGenerateResponse(
  value: unknown,
  allowedIds: Set<string>,
): GenerateResponse {
  if (!value || typeof value !== "object") {
    throw new Error("Formato de outfit inválido");
  }

  const record = value as Record<string, unknown>;

  if (!Array.isArray(record.prendaIds) || record.prendaIds.length === 0) {
    throw new Error('Campo "prendaIds" inválido');
  }

  if (typeof record.explicacion !== "string" || !record.explicacion.trim()) {
    throw new Error('Campo "explicacion" inválido');
  }

  const prendaIds = record.prendaIds.map(String);
  const invalid = prendaIds.filter((id) => !allowedIds.has(id));
  if (invalid.length > 0) {
    throw new Error(`IDs de prenda no válidos: ${invalid.join(", ")}`);
  }

  return {
    prendaIds,
    explicacion: record.explicacion.trim(),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return errorResponse("Método no permitido", 405);
  }

  try {
    const body = (await req.json()) as GenerateRequest;
    const prendas = body.prendas ?? [];
    const contexto = body.contexto ?? {};

    if (prendas.length < 2) {
      return errorResponse("Se necesitan al menos 2 prendas", 400);
    }

    const allowedIds = new Set(prendas.map((p) => p.id));
    const prompt = buildOutfitPrompt(prendas, contexto);

    const rawText = await callAnthropicMessages(
      [{ role: "user", content: prompt }],
      { maxTokens: 1024 },
    );

    const parsed = parseJsonFromClaude<unknown>(rawText);
    const result = validateGenerateResponse(parsed, allowedIds);

    return jsonResponse(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al generar outfit";
    return errorResponse(message, 500);
  }
});
