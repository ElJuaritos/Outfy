import { Image } from "expo-image";
import { Text, View } from "react-native";

import type { Garment } from "@/features/wardrobe/types";
import { colors } from "@/lib/theme/colors";

type GarmentPhotoCellProps = {
  garment?: Garment;
  label?: string;
  className?: string;
  imageHeight?: number;
};

/** Celda con foto de prenda o placeholder estilo mockup. */
export function GarmentPhotoCell({
  garment,
  label,
  className = "",
  imageHeight = 140,
}: GarmentPhotoCellProps) {
  const displayLabel = label ?? garment?.tipo ?? "Prenda";

  return (
    <View
      className={`overflow-hidden rounded-2xl border border-sand bg-cream ${className}`}
    >
      <View style={{ height: imageHeight, width: "100%" }}>
        {garment?.imageUrl ? (
          <Image
            source={{ uri: garment.imageUrl }}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
            transition={200}
          />
        ) : (
          <View
            className="flex-1 items-center justify-center px-3"
            style={{ backgroundColor: colors.cream }}
          >
            <Text className="text-center text-xs text-taupe">
              Foto: {displayLabel}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
