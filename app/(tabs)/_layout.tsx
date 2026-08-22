import { Tabs } from "expo-router";

import { FloatingTabBar } from "@/components/layout/FloatingTabBar";
import { colors } from "@/lib/theme/colors";

/** Tab bar flotante: Home, Clóset, Generar, Guardado, Perfil. */
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: colors.white,
        },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="closet" options={{ title: "Clóset" }} />
      <Tabs.Screen name="generate" options={{ title: "Generar" }} />
      <Tabs.Screen name="guardado" options={{ title: "Guardado" }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil" }} />
    </Tabs>
  );
}
