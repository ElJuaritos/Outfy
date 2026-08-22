import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/components/providers/AuthProvider";
import { PasswordRecoveryListener } from "@/components/providers/PasswordRecoveryListener";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { colors } from "@/lib/theme/colors";

import "../global.css";

/** Layout raíz: providers, estilos globales y stack de navegación. */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <AuthProvider>
          <PasswordRecoveryListener />
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.white },
            }}
          >
            <Stack.Screen
              name="camera-capture"
              options={{
                presentation: "fullScreenModal",
                animation: "slide_from_bottom",
              }}
            />
          </Stack>
        </AuthProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
