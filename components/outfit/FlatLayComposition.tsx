import { Image } from "expo-image";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import type { Garment } from "@/features/wardrobe/types";

type FlatLayCompositionProps = {
  garments: Garment[];
};

/** Composición flat-lay de prendas del outfit (sin maniquí). */
export function FlatLayComposition({ garments }: FlatLayCompositionProps) {
  if (garments.length === 0) {
    return (
      <View className="min-h-48 items-center justify-center rounded-2xl border border-sand bg-white">
        <Text className="text-taupe">No hay prendas para mostrar</Text>
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(450).springify()}
      className="rounded-2xl border border-sand bg-white p-4"
    >
      <View className="min-h-56 flex-row flex-wrap items-center justify-center gap-3">
        {garments.map((garment, index) => (
          <Animated.View
            key={garment.id}
            entering={FadeInDown.delay(index * 80).duration(400)}
            className="w-[44%] overflow-hidden rounded-xl border border-sand bg-ivory"
          >
            <View className="aspect-square w-full">
              {garment.imageUrl ? (
                <Image
                  source={{ uri: garment.imageUrl }}
                  contentFit="cover"
                  className="h-full w-full"
                />
              ) : (
                <View className="flex-1 items-center justify-center bg-cream">
                  <Text className="text-xs text-taupe">Sin foto</Text>
                </View>
              )}
            </View>
            <Text
              className="px-2 py-1.5 text-center text-xs font-medium capitalize text-camel"
              numberOfLines={1}
            >
              {garment.tipo ?? "Prenda"}
            </Text>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
}
