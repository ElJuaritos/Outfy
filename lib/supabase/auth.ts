import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "./client";

export type SignUpInput = {
  email: string;
  password: string;
  fullName: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

/** Sesión actual (sin crear usuario). */
export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

/** Usuario autenticado actual. */
export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

/** Registro con email/contraseña + nombre en metadata. */
export async function signUpWithEmail({
  email,
  password,
  fullName,
}: SignUpInput) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) throw error;
  return data;
}

/** Inicio de sesión con email/contraseña. */
export async function signInWithEmail({ email, password }: SignInInput) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;
  return data;
}

/** Cierra la sesión actual. */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/** Envía email con enlace para restablecer contraseña. */
export async function resetPasswordForEmail(email: string, redirectTo: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    { redirectTo },
  );

  if (error) throw error;
}

/** Actualiza la contraseña del usuario en sesión de recovery. */
export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/** Actualiza el nombre visible en user_metadata. */
export async function updateUserDisplayName(fullName: string) {
  const { error } = await supabase.auth.updateUser({
    data: { full_name: fullName.trim() },
  });

  if (error) throw error;
}
