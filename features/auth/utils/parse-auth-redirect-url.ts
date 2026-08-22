import * as Linking from "expo-linking";

import { supabase } from "@/lib/supabase/client";

type RecoveryParams = {
  code?: string;
  accessToken?: string;
  refreshToken?: string;
};

function parseHashParams(url: string): Record<string, string> {
  const hashIndex = url.indexOf("#");
  if (hashIndex === -1) return {};

  const hash = url.slice(hashIndex + 1);
  const params: Record<string, string> = {};

  for (const part of hash.split("&")) {
    const [key, value] = part.split("=");
    if (key && value) {
      params[decodeURIComponent(key)] = decodeURIComponent(value);
    }
  }

  return params;
}

/** Extrae code o tokens del deep link de recuperación de contraseña. */
export function getRecoveryParamsFromUrl(url: string): RecoveryParams {
  const parsed = Linking.parse(url);
  const query = parsed.queryParams ?? {};
  const hash = parseHashParams(url);

  const code =
    typeof query.code === "string"
      ? query.code
      : typeof hash.code === "string"
        ? hash.code
        : undefined;

  const accessToken = hash.access_token;
  const refreshToken = hash.refresh_token;

  return { code, accessToken, refreshToken };
}

function isResetPasswordUrl(url: string): boolean {
  return url.includes("reset-password");
}

/** Completa la sesión de recovery a partir del deep link outfy://reset-password. */
export async function createSessionFromRecoveryUrl(url: string): Promise<void> {
  if (!isResetPasswordUrl(url)) return;

  const { code, accessToken, refreshToken } = getRecoveryParamsFromUrl(url);

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }

  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
    return;
  }

  throw new Error("Enlace de recuperación inválido o expirado.");
}
