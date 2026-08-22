import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHomeUser } from "@/features/home/hooks/use-home-user";
import { colors } from "@/lib/theme/colors";

/** Confirmación final del onboarding — Paso 3 de 3. */
export default function ListoScreen() {
  const insets = useSafeAreaInsets();
  const { displayName } = useHomeUser();
  const [firstName, setFirstName] = useState("tú");

  useEffect(() => {
    const name = displayName.split(" ")[0]?.trim();
    if (name) setFirstName(name);
  }, [displayName]);

  return (
    <View
      className="flex-1 bg-white px-6"
      style={{
        backgroundColor: colors.white,
        paddingTop: insets.top + 48,
        paddingBottom: insets.bottom + 24,
      }}
    >
      <View className="flex-1 items-center justify-center">
        <View className="mb-6 h-20 w-20 items-center justify-center rounded-full bg-cream">
          <Ionicons name="checkmark" size={40} color={colors.camel} />
        </View>

        <Text className="text-center text-3xl font-semibold text-camel">
          ¡Todo listo, {firstName}!
        </Text>
        <Text className="mt-3 px-4 text-center text-base leading-6 text-taupe">
          Tu clóset digital está configurado. Empecemos por agregar tus primeras
          prendas.
        </Text>
      </View>

      <Pressable
        onPress={() => router.replace("/(tabs)/closet")}
        className="items-center rounded-full bg-camel py-4"
      >
        <Text className="text-base font-semibold text-white">
          Agregar mi primera prenda
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.replace("/(tabs)/home")}
        className="mt-4 py-3"
      >
        <Text className="text-center text-sm font-medium text-camel">
          Explorar la app primero
        </Text>
      </Pressable>
    </View>
  );
}
