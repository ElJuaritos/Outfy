import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";

import { ContextChips } from "@/components/outfit/ContextChips";
import { OutfitPhotoMosaic } from "@/components/outfit/OutfitPhotoMosaic";
import { tabContentBottomPadding } from "@/components/layout/tab-bar-metrics";
import { LIKED_OUTFITS_FULL_LIMIT } from "@/features/home/constants";
import { useLikedOutfits } from "@/features/home/hooks/use-liked-outfits";
import { resolveGarmentsByIds, useAllGarments } from "@/features/wardrobe/hooks/use-all-garments";
import { colors } from "@/lib/theme/colors";

/** Outfits guardados con like — lista vertical con mosaico de fotos. */
export default function GuardadoScreen() {
  const insets = useSafeAreaInsets();
  const { outfits, isLoading, error } = useLikedOutfits({
    limit: LIKED_OUTFITS_FULL_LIMIT,
  });
  const { garments, isLoading: garmentsLoading } = useAllGarments();

  const loading = isLoading || garmentsLoading;

  return (
    <View
      className="flex-1 bg-white"
      style={{ backgroundColor: colors.white, paddingTop: insets.top }}
    >
      <View className="px-5 pt-4">
        <Text className="text-2xl font-semibold text-camel">Guardado</Text>
        <Text className="mt-1 text-sm text-taupe">
          Tus outfits favoritos guardados con like.
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.camel} className="mt-10" />
      ) : error ? (
        <Text className="mt-6 px-5 text-sm text-red-600">{error}</Text>
      ) : outfits.length === 0 ? (
        <View className="mx-5 mt-8 rounded-2xl border border-sand bg-white px-4 py-8">
          <Text className="text-center text-sm text-taupe">
            Aún no tienes outfits guardados. Genera uno y dale like o usa
            “Guardar en mi clóset”.
          </Text>
          <Pressable
            onPress={() => router.push("/(tabs)/generate")}
            className="mt-4 items-center rounded-xl bg-camel py-3"
          >
            <Text className="text-sm font-semibold text-white">Generar outfit</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: tabContentBottomPadding(insets.bottom),
            gap: 16,
          }}
          showsVerticalScrollIndicator={false}
        >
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
                className="overflow-hidden rounded-3xl border border-sand bg-white p-4"
              >
                <OutfitPhotoMosaic garments={outfitGarments} />
                <View className="mt-4">
                  <ContextChips contexto={outfit.contexto} />
                </View>
                {outfit.explicacion ? (
                  <Text className="mt-3 text-sm leading-6 text-taupe">
                    {outfit.explicacion}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}
