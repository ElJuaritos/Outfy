import {
  ActivityIndicator,
  FlatList,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { GarmentCard } from "@/components/closet/GarmentCard";
import type { Garment } from "@/features/wardrobe/types";

type GarmentGridProps = {
  garments: Garment[];
  isLoading?: boolean;
  onGarmentPress?: (garment: Garment) => void;
};

/** Grid responsivo de 2–3 columnas con prendas del clóset. */
export function GarmentGrid({
  garments,
  isLoading,
  onGarmentPress,
}: GarmentGridProps) {
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 3 : 2;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#B8794A" />
      </View>
    );
  }

  if (garments.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-center text-base text-taupe">
          Tu clóset está vacío. Toca + para agregar tu primera prenda.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={garments}
      key={numColumns}
      numColumns={numColumns}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 112, paddingTop: 8 }}
      renderItem={({ item }) => (
        <GarmentCard garment={item} onPress={onGarmentPress} />
      )}
    />
  );
}
