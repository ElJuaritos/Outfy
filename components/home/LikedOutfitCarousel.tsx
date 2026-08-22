import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { OutfitPhotoMosaic } from "@/components/outfit/OutfitPhotoMosaic";
import type { LikedOutfit } from "@/features/home/services/liked-outfits-service";
import type { ContextoOutfit } from "@/features/outfit-generator/types";
import { resolveGarmentsByIds } from "@/features/wardrobe/hooks/use-all-garments";
import type { Garment } from "@/features/wardrobe/types";

type LikedOutfitCarouselProps = {
  outfits: LikedOutfit[];
  garments: Garment[];
};

function buildOutfitTag(contexto: ContextoOutfit): string {
  const parts = [contexto.ocasion, contexto.hora].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "Outfit guardado";
}

/** Carrusel horizontal de outfits guardados con mosaico de fotos. */
export function LikedOutfitCarousel({
  outfits,
  garments,
}: LikedOutfitCarouselProps) {
  if (outfits.length === 0) {
    return (
      <View className="rounded-2xl border border-sand bg-white px-4 py-6">
        <Text className="text-center text-sm text-taupe">
          Aún no tienes outfits guardados con like.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View className="flex-row gap-3">
        {outfits.map((outfit) => {
          const outfitGarments = resolveGarmentsByIds(garments, outfit.garmentIds);

          return (
            <Pressable
              key={outfit.id}
              onPress={() =>
                router.push({
                  pathname: "/result",
                  params: { outfitId: outfit.outfitId },
                })
              }
              className="w-40 overflow-hidden rounded-2xl border border-sand bg-white"
            >
              <View className="relative bg-white p-2">
                <OutfitPhotoMosaic garments={outfitGarments} variant="compact" />
                <View className="absolute right-3 top-3">
                  <Ionicons name="heart" size={16} color="#B8794A" />
                </View>
              </View>
              <Text
                className="px-3 py-2 text-xs font-medium text-camel"
                numberOfLines={2}
              >
                {buildOutfitTag(outfit.contexto)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
