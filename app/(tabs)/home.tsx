import { router } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ClosetSummaryGrid } from "@/components/home/ClosetSummaryGrid";
import { GenerateOutfitCard } from "@/components/home/GenerateOutfitCard";
import { LikedOutfitCarousel } from "@/components/home/LikedOutfitCarousel";
import { WeatherChip } from "@/components/home/WeatherChip";
import { tabContentBottomPadding } from "@/components/layout/tab-bar-metrics";
import {
  formatTodayDate,
  useHomeUser,
} from "@/features/home/hooks/use-home-user";
import { useLikedOutfits } from "@/features/home/hooks/use-liked-outfits";
import { useAllGarments } from "@/features/wardrobe/hooks/use-all-garments";
import { countGarmentsByCategory } from "@/features/wardrobe/utils/garment-categories";
import { useWeather } from "@/features/weather/hooks/use-weather";
import { colors } from "@/lib/theme/colors";

/** Pantalla principal — saludo, clima, clóset y outfits guardados. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { displayName, isLoading: userLoading } = useHomeUser();
  const { weather, isLoading: weatherLoading } = useWeather();
  const { garments, isLoading: garmentsLoading } = useAllGarments();
  const { outfits: likedOutfits, isLoading: likedLoading } = useLikedOutfits();

  const categoryCounts = useMemo(
    () => countGarmentsByCategory(garments),
    [garments],
  );

  const totalGarments = garments.length;
  const isLoading = userLoading || garmentsLoading || likedLoading;

  return (
    <View
      className="flex-1 bg-white"
      style={{ backgroundColor: colors.white, paddingTop: insets.top }}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: tabContentBottomPadding(insets.bottom),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-4 flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-sm capitalize text-taupe">
              {formatTodayDate()}
            </Text>
            <Text className="mt-1 text-2xl font-semibold text-camel">
              Hola, {displayName}
            </Text>
            <View className="mt-3">
              <WeatherChip weather={weather} isLoading={weatherLoading} />
            </View>
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/perfil")}
            className="h-11 w-11 items-center justify-center rounded-full border border-sand bg-white"
          >
            <Text className="text-base font-semibold text-camel">
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        <GenerateOutfitCard />

        <View className="mt-8 flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-camel">Tu clóset</Text>
          <Pressable onPress={() => router.push("/(tabs)/closet")}>
            <Text className="text-sm font-medium text-camel">Ver todo</Text>
          </Pressable>
        </View>
        <Text className="mb-3 mt-1 text-sm text-taupe">
          {totalGarments} prenda{totalGarments === 1 ? "" : "s"} en total
        </Text>

        {garmentsLoading ? (
          <ActivityIndicator color="#B8794A" className="my-6" />
        ) : (
          <ClosetSummaryGrid counts={categoryCounts} />
        )}

        <View className="mt-8 flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-camel">
            Guardados recientes
          </Text>
          <Pressable onPress={() => router.push("/(tabs)/guardado")}>
            <Text className="text-sm font-medium text-camel">Ver todo</Text>
          </Pressable>
        </View>

        <View className="mt-3">
          {isLoading ? (
            <ActivityIndicator color="#B8794A" />
          ) : (
            <LikedOutfitCarousel outfits={likedOutfits} garments={garments} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
