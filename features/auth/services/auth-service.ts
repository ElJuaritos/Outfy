import {
  getCurrentUser,
  getSession,
  resetPasswordForEmail,
  signInWithEmail,
  signOut,
  signUpWithEmail,
  updatePassword,
  updateUserDisplayName,
  type SignInInput,
  type SignUpInput,
} from "@/lib/supabase/auth";

/** Servicio de autenticación — email/contraseña vía Supabase Auth. */
export const authService = {
  getSession,
  getCurrentUser,
  signUp: signUpWithEmail,
  signIn: signInWithEmail,
  signOut,
  resetPasswordForEmail,
  updatePassword,
  updateDisplayName: updateUserDisplayName,
};

export type { SignInInput, SignUpInput };
