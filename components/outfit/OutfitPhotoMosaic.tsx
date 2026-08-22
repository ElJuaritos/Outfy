import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import type { Garment } from "@/features/wardrobe/types";
import { assignOutfitGarmentSlots } from "@/features/wardrobe/utils/outfit-garment-slots";

import { GarmentPhotoCell } from "./GarmentPhotoCell";

type OutfitPhotoMosaicProps = {
  garments: Garment[];
  variant?: "default" | "compact";
};

/** Mosaico de fotos del outfit — top ancho + bottom/calzado abajo. */
export function OutfitPhotoMosaic({
  garments,
  variant = "default",
}: OutfitPhotoMosaicProps) {
  const compact = variant === "compact";
  const slots = assignOutfitGarmentSlots(garments);
  const topHeight = compact ? 72 : 160;
  const rowHeight = compact ? 56 : 120;

  if (garments.length === 0) {
    return (
      <View className="min-h-40 items-center justify-center rounded-2xl border border-sand bg-white">
        <Text className="text-sm text-taupe">No hay prendas para mostrar</Text>
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(450).springify()}
      className={
        compact
          ? "overflow-hidden rounded-xl"
          : "overflow-hidden rounded-3xl border border-sand bg-white p-3"
      }
    >
      {slots.top ? (
        <GarmentPhotoCell
          garment={slots.top}
          imageHeight={topHeight}
          className="mb-2"
        />
      ) : null}

      <View className="flex-row gap-2">
        {slots.bottom ? (
          <GarmentPhotoCell
            garment={slots.bottom}
            imageHeight={rowHeight}
            className="flex-1"
          />
        ) : (
          <View className="flex-1" />
        )}
        {slots.shoes ? (
          <GarmentPhotoCell
            garment={slots.shoes}
            imageHeight={rowHeight}
            className="flex-1"
          />
        ) : (
          <View className="flex-1" />
        )}
      </View>

      {slots.extras.length > 0 ? (
        <View className="mt-2 flex-row flex-wrap gap-2">
          {slots.extras.map((garment) => (
            <GarmentPhotoCell
              key={garment.id}
              garment={garment}
              imageHeight={compact ? 48 : 88}
              className="w-[31%]"
            />
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}
