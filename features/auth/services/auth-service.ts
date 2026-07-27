import { ensureAnonymousSession, signOut } from "@/lib/supabase/auth";

/** Servicio de autenticación — MVP con sesión anónima persistente. */
export const authService = {
  ensureSession: ensureAnonymousSession,
  signOut,
};
