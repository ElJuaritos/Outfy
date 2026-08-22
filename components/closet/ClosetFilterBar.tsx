import { Pressable, ScrollView, Text, View } from "react-native";

import {
  CLOSET_CATEGORY_LABELS,
  type ClosetCategoryKey,
} from "@/features/wardrobe/utils/garment-categories";
import { useClosetStore, selectClosetFilters } from "@/stores/closetStore";

const CATEGORY_ORDER: ClosetCategoryKey[] = [
  "tops",
  "bottoms",
  "calzado",
  "accesorios",
];

type ClosetFilterBarProps = {
  colorOptions: string[];
};

/** Barra de filtros por categoría y color del clóset. */
export function ClosetFilterBar({ colorOptions }: ClosetFilterBarProps) {
  const filters = useClosetStore(selectClosetFilters);
  const setFilters = useClosetStore((s) => s.setFilters);

  return (
    <View className="px-5 pb-3">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          <FilterChip
            label="Todas"
            selected={filters.category === null}
            onPress={() => setFilters({ category: null })}
          />
          {CATEGORY_ORDER.map((key) => (
            <FilterChip
              key={key}
              label={CLOSET_CATEGORY_LABELS[key]}
              selected={filters.category === key}
              onPress={() => setFilters({ category: key })}
            />
          ))}
        </View>
      </ScrollView>

      {colorOptions.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3"
        >
          <View className="flex-row gap-2">
            <FilterChip
              label="Todos los colores"
              selected={filters.color === null}
              onPress={() => setFilters({ color: null })}
            />
            {colorOptions.map((color) => (
              <FilterChip
                key={color}
                label={color}
                selected={filters.color?.toLowerCase() === color.toLowerCase()}
                onPress={() => setFilters({ color })}
              />
            ))}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-full border px-4 py-2 ${
        selected ? "border-camel bg-cream" : "border-sand bg-white"
      }`}
    >
      <Text
        className={`text-sm font-medium capitalize ${
          selected ? "text-camel" : "text-taupe"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
