/** Normaliza payloads SQLite → tipos Postgres antes de subir a Supabase. */
export function normalizeUploadRecord(
  table: string,
  data: Record<string, unknown>,
): Record<string, unknown> {
  const record = { ...data };

  if (table === "garments" && typeof record.colores === "string") {
    record.colores = parseJsonArray(record.colores);
  }

  if (table === "outfits") {
    if (typeof record.garment_ids === "string") {
      record.garment_ids = parseJsonArray(record.garment_ids);
    }
    if (typeof record.contexto === "string") {
      record.contexto = parseJsonObject(record.contexto);
    }
  }

  if (table === "outfit_feedback") {
    if (typeof record.liked === "number") {
      record.liked = record.liked === 1;
    }
  }

  return record;
}

function parseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseJsonObject(value: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(value) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

/** Códigos Postgres irrecuperables — descartar transacción para no bloquear la cola. */
export const FATAL_UPLOAD_ERROR_CODES = [/^22/, /^23/, /^42501/];
