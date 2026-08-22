import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/lib/theme/colors";

/** Placeholder para secciones de perfil aún no implementadas. */
export default function ProfilePlaceholderScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ title?: string }>();
  const title = typeof params.title === "string" ? params.title : "Sección";

  return (
    <View
      className="flex-1 bg-white px-6"
      style={{ paddingTop: insets.top + 8, backgroundColor: colors.white }}
    >
      <Pressable
        onPress={() => router.back()}
        className="mb-6 h-10 w-10 items-center justify-center"
      >
        <Ionicons name="chevron-back" size={24} color={colors.camel} />
      </Pressable>

      <Text className="text-2xl font-semibold text-camel">{title}</Text>
      <Text className="mt-3 text-base leading-6 text-taupe">
        Esta sección estará disponible pronto.
      </Text>
    </View>
  );
}
