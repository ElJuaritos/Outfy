import { Text, View } from "react-native";

import {
  CLOSET_CATEGORY_LABELS,
  type ClosetCategoryKey,
} from "@/features/wardrobe/utils/garment-categories";

type ClosetSummaryGridProps = {
  counts: Record<ClosetCategoryKey, number>;
};

const CATEGORY_ORDER: ClosetCategoryKey[] = [
  "tops",
  "bottoms",
  "calzado",
  "accesorios",
];

/** Grid de conteo por categoría del clóset. */
export function ClosetSummaryGrid({ counts }: ClosetSummaryGridProps) {
  return (
    <View className="flex-row flex-wrap gap-3">
      {CATEGORY_ORDER.map((key) => (
        <View
          key={key}
          className="min-w-[44%] flex-1 rounded-2xl border border-sand bg-white px-4 py-4"
        >
          <Text className="text-2xl font-semibold text-camel">{counts[key]}</Text>
          <Text className="mt-1 text-sm text-taupe">{CLOSET_CATEGORY_LABELS[key]}</Text>
        </View>
      ))}
    </View>
  );
}
