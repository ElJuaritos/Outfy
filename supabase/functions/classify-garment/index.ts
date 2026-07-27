import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import {
  callAnthropicMessages,
  parseJsonFromClaude,
} from "../_shared/anthropic.ts";
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";

type ClassifyRequest = {
  imagenBase64?: string;
  mediaType?: string;
};

type ClassifyResponse = {
  tipo: string;
  color: string;
  estilo: string;
  temporada: string;
};

const CLASSIFY_PROMPT = `Analiza la foto de esta prenda de ropa.
Responde ÚNICAMENTE con un objeto JSON válido, sin markdown ni texto extra, con exactamente estos campos en español:
- "tipo": categoría (ej. camisa, pantalón, vestido, zapatos)
- "color": color principal predominante
- "estilo": casual, formal, deportivo, elegante, etc.
- "temporada": verano, invierno, entretiempo o "todo el año"`;

function validateClassifyResponse(value: unknown): ClassifyResponse {
  if (!value || typeof value !== "object") {
    throw new Error("Formato de clasificación inválido");
  }

  const record = value as Record<string, unknown>;
  const fields = ["tipo", "color", "estilo", "temporada"] as const;

  for (const field of fields) {
    if (typeof record[field] !== "string" || !record[field].trim()) {
      throw new Error(`Campo "${field}" inválido en respuesta de Claude`);
    }
  }

  return {
    tipo: String(record.tipo).trim(),
    color: String(record.color).trim(),
    estilo: String(record.estilo).trim(),
    temporada: String(record.temporada).trim(),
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
    const body = (await req.json()) as ClassifyRequest;
    const imagenBase64 = body.imagenBase64?.trim();

    if (!imagenBase64) {
      return errorResponse("imagenBase64 es requerido", 400);
    }

    const mediaType = body.mediaType ?? "image/jpeg";

    const rawText = await callAnthropicMessages(
      [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: imagenBase64,
              },
            },
            { type: "text", text: CLASSIFY_PROMPT },
          ],
        },
      ],
      { maxTokens: 512 },
    );

    const parsed = parseJsonFromClaude<unknown>(rawText);
    const result = validateClassifyResponse(parsed);

    return jsonResponse(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al clasificar prenda";
    return errorResponse(message, 500);
  }
});
