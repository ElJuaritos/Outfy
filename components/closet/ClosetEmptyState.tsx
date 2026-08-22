import { Pressable, Text, View } from "react-native";

type ClosetEmptyStateProps = {
  variant: "empty-closet" | "no-results";
  message?: string;
  onAddPress?: () => void;
  onClearFilters?: () => void;
};

/** Empty state del clóset — vacío total o sin resultados de filtro. */
export function ClosetEmptyState({
  variant,
  message,
  onAddPress,
  onClearFilters,
}: ClosetEmptyStateProps) {
  if (variant === "empty-closet") {
    return (
      <View className="mx-5 flex-1 items-center justify-center pb-24">
        <View className="w-full rounded-2xl border border-sand bg-white px-6 py-8">
          <Text className="text-center text-lg font-semibold text-camel">
            Tu clóset está vacío
          </Text>
          <Text className="mt-3 text-center text-sm leading-6 text-taupe">
            Agrega tu primera prenda con una foto. Outfy la clasificará
            automáticamente para ayudarte a combinar outfits.
          </Text>
          {onAddPress ? (
            <Pressable
              onPress={onAddPress}
              className="mt-5 items-center rounded-xl bg-camel py-3"
            >
              <Text className="text-sm font-semibold text-white">Agregar prenda</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View className="mx-5 flex-1 items-center justify-center pb-24">
      <View className="w-full rounded-2xl border border-sand bg-white px-6 py-8">
        <Text className="text-center text-base font-medium text-camel">
          {message ?? "Sin resultados para este filtro"}
        </Text>
        <Text className="mt-2 text-center text-sm text-taupe">
          Prueba otra categoría o color, o muestra todas tus prendas.
        </Text>
        {onClearFilters ? (
          <Pressable
            onPress={onClearFilters}
            className="mt-5 items-center rounded-xl border border-sand bg-white py-3"
          >
            <Text className="text-sm font-semibold text-camel">Ver todas</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
