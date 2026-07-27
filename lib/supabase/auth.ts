import { supabase } from "./client";

/** Garantiza sesión activa; en MVP usa auth anónima de un solo usuario. */
export async function ensureAnonymousSession() {
  const { data: sessionData } = await supabase.auth.getSession();

  if (sessionData.session) {
    return sessionData.session;
  }

  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  return data.session;
}

/** Cierra la sesión actual (útil para pruebas). */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
