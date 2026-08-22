import { Stack } from "expo-router";

import { colors } from "@/lib/theme/colors";

/** Stack de autenticación — login y registro. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.white },
        animation: "slide_from_right",
      }}
    />
  );
}
