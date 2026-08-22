type AuthErrorContext = "login" | "register" | "forgot" | "reset";

const FALLBACK: Record<AuthErrorContext, string> = {
  login: "No se pudo iniciar sesión.",
  register: "No se pudo crear la cuenta.",
  forgot: "No se pudo enviar el enlace de recuperación.",
  reset: "No se pudo actualizar la contraseña.",
};

function normalizeMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "";
}

/** Mapea errores de Supabase Auth a mensajes claros en español. */
export function mapAuthError(
  error: unknown,
  context: AuthErrorContext,
): string {
  const raw = normalizeMessage(error).toLowerCase();

  if (!raw) return FALLBACK[context];

  if (raw.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }

  if (
    raw.includes("user already registered") ||
    raw.includes("already been registered")
  ) {
    return "Ya existe una cuenta con ese correo.";
  }

  if (raw.includes("password") && (raw.includes("at least") || raw.includes("weak"))) {
    return "La contraseña es demasiado corta o débil.";
  }

  if (
    (raw.includes("invalid") && raw.includes("email")) ||
    raw.includes("unable to validate email")
  ) {
    return "El formato del correo no es válido.";
  }

  if (
    raw.includes("rate limit") ||
    raw.includes("only request this after") ||
    raw.includes("too many requests")
  ) {
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  }

  if (
    raw.includes("network") ||
    raw.includes("failed to fetch") ||
    raw.includes("network request failed")
  ) {
    return "Sin conexión. Revisa tu internet e inténtalo de nuevo.";
  }

  if (raw.includes("email not confirmed")) {
    return "Confirma tu correo antes de iniciar sesión.";
  }

  if (
    raw.includes("invalid") &&
    (raw.includes("link") || raw.includes("token") || raw.includes("session"))
  ) {
    return "El enlace de recuperación es inválido o expiró. Solicita uno nuevo.";
  }

  if (context === "forgot") {
    return FALLBACK.forgot;
  }

  return FALLBACK[context];
}
