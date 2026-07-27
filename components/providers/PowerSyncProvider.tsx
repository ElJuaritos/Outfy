import { PowerSyncContext } from "@powersync/react-native";
import { useEffect, useState, type PropsWithChildren } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { ensureAnonymousSession } from "@/lib/supabase/auth";
import { connectPowerSync, powerSyncDb } from "@/lib/powersync";

type PowerSyncProviderProps = PropsWithChildren<{
  /** Si false, no intenta conectar (p. ej. pantallas sin auth). */
  enabled?: boolean;
}>;

/** Inicializa auth anónima + conexión PowerSync y expone el contexto SQLite. */
export function PowerSyncProvider({
  children,
  enabled = true,
}: PowerSyncProviderProps) {
  const [ready, setReady] = useState(!enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    (async () => {
      try {
        await ensureAnonymousSession();
        await connectPowerSync();
        if (!cancelled) setReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error de PowerSync");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-center text-base text-taupe">{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#B8794A" />
      </View>
    );
  }

  return (
    <PowerSyncContext.Provider value={powerSyncDb}>
      {children}
    </PowerSyncContext.Provider>
  );
}
