import { useEffect, useState, type PropsWithChildren } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { supabase } from "@/lib/supabase/client";
import { colors } from "@/lib/theme/colors";

/**
 * Espera la resolución inicial de sesión Supabase (sin forzar anónimo).
 * El ruteo en index decide login / onboarding / home.
 */
export function AuthProvider({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    supabase.auth
      .getSession()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error de autenticación");
          setReady(true);
        }
      });

    const { data: subscription } = supabase.auth.onAuthStateChange(() => {
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  if (!ready) {
    return (
      <View
        className="flex-1 items-center justify-center bg-white"
        style={{ flex: 1, backgroundColor: colors.white }}
      >
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

  if (error) {
    return (
      <View
        className="flex-1 items-center justify-center bg-white px-6"
        style={{ flex: 1, backgroundColor: colors.white }}
      >
        <Text className="text-center text-base text-taupe">{error}</Text>
      </View>
    );
  }

  return children;
}
