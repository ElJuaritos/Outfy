import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";

import { AUTH_ROUTES } from "@/features/auth/constants";
import { createSessionFromRecoveryUrl } from "@/features/auth/utils/parse-auth-redirect-url";
import { supabase } from "@/lib/supabase/client";

/** Procesa deep links de recovery y redirige a reset-password. */
export function PasswordRecoveryListener() {
  useEffect(() => {
    let cancelled = false;

    async function handleUrl(url: string | null) {
      if (!url || cancelled || !url.includes("reset-password")) return;

      try {
        await createSessionFromRecoveryUrl(url);
        if (!cancelled) {
          router.replace(AUTH_ROUTES.resetPassword);
        }
      } catch {
        if (!cancelled) {
          router.replace(AUTH_ROUTES.resetPassword);
        }
      }
    }

    Linking.getInitialURL().then((url) => void handleUrl(url));

    const subscription = Linking.addEventListener("url", ({ url }) => {
      void handleUrl(url);
    });

    const { data: authSubscription } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === "PASSWORD_RECOVERY" && !cancelled) {
          router.replace(AUTH_ROUTES.resetPassword);
        }
      },
    );

    return () => {
      cancelled = true;
      subscription.remove();
      authSubscription.subscription.unsubscribe();
    };
  }, []);

  return null;
}
