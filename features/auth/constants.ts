/** Constantes del dominio de autenticación. */
export const AUTH_ROUTES = {
  login: "/(auth)/login",
  register: "/(auth)/register",
  forgotPassword: "/(auth)/forgot-password",
  resetPassword: "/(auth)/reset-password",
} as const;

export const AUTH_MIN_PASSWORD_LENGTH = 6;

/** Deep link registrado en Supabase Redirect URLs. */
export const AUTH_RESET_REDIRECT_URL = "outfy://reset-password";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Valida formato básico de email en cliente. */
export function isValidEmailFormat(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}
