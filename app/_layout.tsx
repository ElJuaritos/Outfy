import { Redirect, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { QueryProvider } from "@/components/providers/QueryProvider";
import { PowerSyncProvider } from "@/components/providers/PowerSyncProvider";
import { colors } from "@/lib/theme/colors";

/** Layout raíz: stack con tabs, onboarding, resultado y detalle. */
export default function RootLayout() {
  return (
    <QueryProvider>
      <PowerSyncProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.ivory },
          }}
        />
      </PowerSyncProvider>
    </QueryProvider>
  );
}
