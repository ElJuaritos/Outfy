/** Utilidades compartidas para llamadas a Gemini en Edge Functions. */

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

/** gemini-2.0-flash está apagado (junio 2026); usar Flash actual. */
const DEFAULT_MODEL = "gemini-3.6-flash";

export type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string; code?: number; status?: string };
};

/** Elimina fences markdown y parsea JSON de forma segura. */
export function parseJsonFromModel<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error("Gemini no devolvió JSON válido");
  }
}

/** Extrae texto plano de la respuesta generateContent de Gemini. */
export function extractTextFromGeminiResponse(data: GeminiResponse): string {
  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Respuesta vacía de Gemini");
  }

  return text;
}

/** Llama a generateContent con manejo de errores HTTP. */
export async function callGeminiGenerateContent(
  parts: GeminiPart[],
  options?: { model?: string; maxTokens?: number },
): Promise<string> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no configurada en Supabase Secrets");
  }

  const model = options?.model ?? DEFAULT_MODEL;
  const url = `${GEMINI_API_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        maxOutputTokens: options?.maxTokens ?? 1024,
        temperature: 0.2,
      },
    }),
  });

  const data = (await response.json()) as GeminiResponse;

  if (!response.ok) {
    throw new Error(data.error?.message ?? `Gemini HTTP ${response.status}`);
  }

  return extractTextFromGeminiResponse(data);
}

export { DEFAULT_MODEL };
