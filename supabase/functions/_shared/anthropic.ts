/** Utilidades compartidas para llamadas a Anthropic en Edge Functions. */

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const DEFAULT_MODEL = "claude-sonnet-4-20250514";

type AnthropicContentBlock =
  | { type: "text"; text: string }
  | {
      type: "image";
      source: { type: "base64"; media_type: string; data: string };
    };

type AnthropicMessage = {
  role: "user" | "assistant";
  content: AnthropicContentBlock[] | string;
};

type AnthropicResponse = {
  content?: Array<{ type: string; text?: string }>;
  error?: { message?: string };
};

/** Elimina fences markdown y parsea JSON de forma segura. */
export function parseJsonFromClaude<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error("Claude no devolvió JSON válido");
  }
}

/** Extrae texto plano de la respuesta de Anthropic. */
export function extractTextFromAnthropicResponse(data: AnthropicResponse): string {
  const block = data.content?.find((item) => item.type === "text");
  if (!block?.text) {
    throw new Error("Respuesta vacía de Anthropic");
  }
  return block.text;
}

/** Llama a POST /v1/messages con manejo de errores HTTP. */
export async function callAnthropicMessages(
  messages: AnthropicMessage[],
  options?: { model?: string; maxTokens?: number },
): Promise<string> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY no configurada en Supabase Secrets");
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": ANTHROPIC_VERSION,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: options?.model ?? DEFAULT_MODEL,
      max_tokens: options?.maxTokens ?? 1024,
      messages,
    }),
  });

  const data = (await response.json()) as AnthropicResponse;

  if (!response.ok) {
    throw new Error(data.error?.message ?? `Anthropic HTTP ${response.status}`);
  }

  return extractTextFromAnthropicResponse(data);
}

export { DEFAULT_MODEL };
