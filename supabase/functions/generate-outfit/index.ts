import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import {
  callGeminiGenerateContent,
  parseJsonFromModel,
} from "../_shared/gemini.ts";
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";

type PrendaInput = {
  id: string;
  tipo?: string;
  colores?: string[];
  temporada?: string;
  estilo?: string;
  fit?: string;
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

type PerfilInput = {
  estilos?: string[];
  tonos_favoritos?: string[];
  talla?: string | null;
};

type FeedbackHistoryItem = {
  liked: boolean;
  garmentIds: string[];
  ocasion?: string;
};

type FeedbackInput = {
  recent?: FeedbackHistoryItem[];
  likedGarmentIds?: string[];
  dislikedGarmentIds?: string[];
  rejectedCombinations?: string[][];
};

type GenerateRequest = {
  prendas?: PrendaInput[];
  contexto?: ContextoInput;
  perfil?: PerfilInput;
  feedback?: FeedbackInput;
};

type GenerateResponse = {
  prendaIds: string[];
  explicacion: string;
};

function normalizePerfil(perfil?: PerfilInput): PerfilInput {
  return {
    estilos: Array.isArray(perfil?.estilos) ? perfil.estilos.map(String) : [],
    tonos_favoritos: Array.isArray(perfil?.tonos_favoritos)
      ? perfil.tonos_favoritos.map(String)
      : [],
    talla: perfil?.talla ? String(perfil.talla) : null,
  };
}

function normalizeFeedback(feedback?: FeedbackInput): FeedbackInput {
  return {
    recent: Array.isArray(feedback?.recent)
      ? feedback.recent
          .map((entry) => ({
            liked: Boolean(entry.liked),
            garmentIds: Array.isArray(entry.garmentIds)
              ? entry.garmentIds.map(String)
              : [],
            ocasion: entry.ocasion ? String(entry.ocasion) : undefined,
          }))
          .filter((entry) => entry.garmentIds.length > 0)
      : [],
    likedGarmentIds: Array.isArray(feedback?.likedGarmentIds)
      ? feedback.likedGarmentIds.map(String)
      : [],
    dislikedGarmentIds: Array.isArray(feedback?.dislikedGarmentIds)
      ? feedback.dislikedGarmentIds.map(String)
      : [],
    rejectedCombinations: Array.isArray(feedback?.rejectedCombinations)
      ? feedback.rejectedCombinations
          .map((combo) =>
            Array.isArray(combo) ? combo.map(String).sort() : []
          )
          .filter((combo) => combo.length > 0)
      : [],
  };
}

function buildFeedbackPromptSection(feedback: FeedbackInput): string {
  const hasRecent = feedback.recent.length > 0;
  const hasLiked = feedback.likedGarmentIds.length > 0;
  const hasDisliked = feedback.dislikedGarmentIds.length > 0;
  const hasRejected = feedback.rejectedCombinations.length > 0;

  if (!hasRecent && !hasLiked && !hasDisliked && !hasRejected) {
    return "";
  }

  const rules: string[] = [];

  if (hasLiked) {
    rules.push(
      `- Prioriza prendas que el usuario marcó con like: ${feedback.likedGarmentIds.join(", ")}.`,
    );
  }

  if (hasDisliked) {
    rules.push(
      `- Reduce el peso de prendas asociadas a dislike: ${feedback.dislikedGarmentIds.join(", ")}.`,
    );
  }

  if (hasRejected) {
    rules.push(
      "- No repitas exactamente estas combinaciones rechazadas (orden no importa):",
    );
    for (const combo of feedback.rejectedCombinations) {
      rules.push(`  · [${combo.join(", ")}]`);
    }
  }

  if (hasRecent) {
    rules.push(
      "- Usa el historial reciente para evitar combinaciones similares a outfits con dislike y acercarte a patrones con like.",
    );
  }

  return `
Historial de feedback del usuario:
${JSON.stringify(feedback)}

Reglas según feedback:
${rules.join("\n")}
`;
}

function buildOutfitPrompt(
  prendas: PrendaInput[],
  contexto: ContextoInput,
  perfil: PerfilInput,
  feedback: FeedbackInput,
): string {
  const catalog = prendas.map((p) =>
    JSON.stringify({
      id: p.id,
      tipo: p.tipo ?? "desconocido",
      colores: p.colores ?? [],
      temporada: p.temporada ?? "",
      estilo: p.estilo ?? "",
      fit: p.fit ?? "",
    }),
  );

  const hasEstilos = perfil.estilos.length > 0;
  const hasTonos = perfil.tonos_favoritos.length > 0;
  const hasTalla = Boolean(perfil.talla);

  const perfilRules: string[] = [];
  if (hasEstilos) {
    perfilRules.push(
      `- Prioriza prendas y combinaciones alineadas con los estilos del perfil: ${perfil.estilos.join(", ")}.`,
    );
  }
  if (hasTonos) {
    perfilRules.push(
      `- Prefiere paletas que incluyan los tonos favoritos del usuario: ${perfil.tonos_favoritos.join(", ")}.`,
    );
  }
  if (hasTalla) {
    perfilRules.push(
      `- Considera la talla ${perfil.talla} para proporciones, capas y siluetas equilibradas.`,
    );
  }

  const perfilSection = hasEstilos || hasTonos || hasTalla
    ? `
Preferencias del perfil:
${JSON.stringify(perfil)}
`
    : "";

  const perfilRulesSection = perfilRules.length > 0
    ? `
Reglas de personalización:
${perfilRules.join("\n")}
`
    : "";

  const feedbackSection = buildFeedbackPromptSection(feedback);

  return `Eres un estilista personal. Arma UN outfit coherente usando SOLO prendas del catálogo.

Catálogo (array JSON):
[${catalog.join(",")}]

Contexto:
${JSON.stringify(contexto)}
${perfilSection}${perfilRulesSection}${feedbackSection}
Reglas:
- Usa únicamente IDs existentes en el catálogo.
- Incluye entre 2 y 6 prendas si hay suficientes.
- Considera el campo "fit" (skinny, normal, oversize) para combinar cortes coherentes.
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
    const perfil = normalizePerfil(body.perfil);
    const feedback = normalizeFeedback(body.feedback);

    if (prendas.length < 2) {
      return errorResponse("Se necesitan al menos 2 prendas", 400);
    }

    const allowedIds = new Set(prendas.map((p) => p.id));
    const prompt = buildOutfitPrompt(prendas, contexto, perfil, feedback);

    const rawText = await callGeminiGenerateContent(
      [{ text: prompt }],
      { model: "gemini-3.6-flash", maxTokens: 1024 },
    );

    const parsed = parseJsonFromModel<unknown>(rawText);
    const result = validateGenerateResponse(parsed, allowedIds);

    return jsonResponse(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al generar outfit";
    return errorResponse(message, 500);
  }
});
