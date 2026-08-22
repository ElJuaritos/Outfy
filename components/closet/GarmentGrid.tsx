import {
  ActivityIndicator,
  FlatList,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ClosetEmptyState } from "@/components/closet/ClosetEmptyState";
import { GarmentCard } from "@/components/closet/GarmentCard";
import { tabContentBottomPadding } from "@/components/layout/tab-bar-metrics";
import { getFilterEmptyMessage } from "@/features/wardrobe/utils/filter-garments";
import type { Garment } from "@/features/wardrobe/types";
import { useClosetStore, selectClosetFilters } from "@/stores/closetStore";

type GarmentGridProps = {
  garments: Garment[];
  totalCount: number;
  hasActiveFilters?: boolean;
  isLoading?: boolean;
  onGarmentPress?: (garment: Garment) => void;
  onAddPress?: () => void;
  onClearFilters?: () => void;
};

/** Grid responsivo de 2–3 columnas con prendas del clóset. */
export function GarmentGrid({
  garments,
  totalCount,
  hasActiveFilters,
  isLoading,
  onGarmentPress,
  onAddPress,
  onClearFilters,
}: GarmentGridProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const filters = useClosetStore(selectClosetFilters);
  const numColumns = width >= 768 ? 3 : 2;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#B8794A" />
      </View>
    );
  }

  if (totalCount === 0) {
    return <ClosetEmptyState variant="empty-closet" onAddPress={onAddPress} />;
  }

  if (garments.length === 0 && hasActiveFilters) {
    return (
      <ClosetEmptyState
        variant="no-results"
        message={getFilterEmptyMessage(filters)}
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <FlatList
      className="flex-1"
      style={{ flex: 1 }}
      data={garments}
      key={numColumns}
      numColumns={numColumns}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{
        paddingHorizontal: 8,
        paddingBottom: tabContentBottomPadding(insets.bottom),
        paddingTop: 8,
      }}
      renderItem={({ item }) => (
        <GarmentCard garment={item} onPress={onGarmentPress} />
      )}
    />
  );
}
