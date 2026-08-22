import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

/** Tarjeta CTA para generar outfit del día. */
export function GenerateOutfitCard() {
  return (
    <Pressable
      onPress={() => router.push("/(tabs)/generate")}
      className="flex-row items-center justify-between rounded-3xl bg-camel px-5 py-5"
    >
      <View className="flex-1 pr-4">
        <Text className="text-xs font-medium uppercase tracking-widest text-ivory/80">
          Sugerencia de hoy
        </Text>
        <Text className="mt-1 text-xl font-semibold text-ivory">
          Genera tu outfit del día
        </Text>
        <Text className="mt-1 text-sm text-ivory/90">
          Basado en el clima y tu clóset
        </Text>
      </View>
      <View className="h-12 w-12 items-center justify-center rounded-full bg-ivory">
        <Ionicons name="arrow-forward" size={22} color="#B8794A" />
      </View>
    </Pressable>
  );
}
