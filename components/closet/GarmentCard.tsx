import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import type { Garment } from "@/features/wardrobe/types";

type GarmentCardProps = {
  garment: Garment;
  onPress?: (garment: Garment) => void;
};

/** Tarjeta de prenda para el grid del clóset. */
export function GarmentCard({ garment, onPress }: GarmentCardProps) {
  return (
    <Pressable
      onPress={() => onPress?.(garment)}
      className="mb-3 flex-1 overflow-hidden rounded-2xl border border-sand bg-white"
      style={{ marginHorizontal: 4 }}
    >
      <View className="aspect-[3/4] w-full bg-cream" style={{ width: "100%" }}>
        {garment.imageUrl ? (
          <Image
            source={{ uri: garment.imageUrl }}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
            transition={200}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-sm text-taupe">Sin imagen</Text>
          </View>
        )}
      </View>
      <View className="px-3 py-2">
        <Text className="text-sm font-medium capitalize text-camel" numberOfLines={1}>
          {garment.tipo || "Prenda"}
        </Text>
        {garment.colores.length > 0 ? (
          <Text className="mt-0.5 text-xs text-taupe" numberOfLines={1}>
            {garment.colores.join(", ")}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
