/**
 * Extrae mensaje útil de errores de supabase.functions.invoke.
 * El cliente a menudo solo dice "non-2xx"; el body trae { error: "..." }.
 */
export async function getFunctionsErrorMessage(
  error: unknown,
  fallback = "Error en Edge Function",
): Promise<string> {
  if (!error || typeof error !== "object") return fallback;

  const maybeContext = (error as { context?: Response }).context;
  if (maybeContext && typeof maybeContext.json === "function") {
    try {
      const body = (await maybeContext.json()) as { error?: string };
      if (typeof body?.error === "string" && body.error.trim()) {
        return body.error.trim();
      }
    } catch {
      // ignore parse errors
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
