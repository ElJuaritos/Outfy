import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, SlideInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ContextChips } from "@/components/outfit/ContextChips";
import { FeedbackBar } from "@/components/outfit/FeedbackBar";
import { OutfitPhotoMosaic } from "@/components/outfit/OutfitPhotoMosaic";
import { useOutfitDetail } from "@/features/outfit-generator/hooks/use-outfit-detail";
import { outfitFeedbackService } from "@/features/outfit-generator/services/outfit-feedback-service";
import type { ContextoOutfit } from "@/features/outfit-generator/types";
import {
  resolveGarmentsByIds,
  useAllGarments,
} from "@/features/wardrobe/hooks/use-all-garments";
import { queryClient } from "@/lib/react-query/client";
import { supabase } from "@/lib/supabase/client";
import { useOutfitSessionStore } from "@/stores/outfitSessionStore";

type ViewModel = {
  outfitId: string;
  prendaIds: string[];
  explicacion: string;
  contexto: ContextoOutfit;
};

/** Resultado del outfit — post-generación (sesión) o detalle de uno guardado (outfitId). */
export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ outfitId?: string }>();
  const routeOutfitId =
    typeof params.outfitId === "string" ? params.outfitId : undefined;

  const session = useOutfitSessionStore((s) => s.session);
  const clearSession = useOutfitSessionStore((s) => s.clearSession);
  const { garments, isLoading: garmentsLoading } = useAllGarments();

  const isExistingMode = Boolean(routeOutfitId);
  const {
    outfit: loadedOutfit,
    liked: loadedLiked,
    isLoading: detailLoading,
    error: detailError,
    notFound,
  } = useOutfitDetail(isExistingMode ? routeOutfitId : undefined);

  const viewModel: ViewModel | null = useMemo(() => {
    if (isExistingMode && loadedOutfit?.id) {
      return {
        outfitId: loadedOutfit.id,
        prendaIds: loadedOutfit.garmentIds,
        explicacion: loadedOutfit.explicacion ?? "",
        contexto: loadedOutfit.contexto,
      };
    }

    if (!isExistingMode && session) {
      return {
        outfitId: session.outfitId,
        prendaIds: session.prendaIds,
        explicacion: session.explicacion,
        contexto: session.contexto,
      };
    }

    return null;
  }, [isExistingMode, loadedOutfit, session]);

  const [liked, setLiked] = useState<boolean | null>(null);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (isExistingMode) {
      setLiked(loadedLiked);
      return;
    }
    setLiked(null);
  }, [isExistingMode, loadedLiked, routeOutfitId]);

  useEffect(() => {
    if (isExistingMode) return;
    if (!session) {
      router.replace("/(tabs)/generate");
    }
  }, [isExistingMode, session]);

  const outfitGarments = useMemo(() => {
    if (!viewModel) return [];
    return resolveGarmentsByIds(garments, viewModel.prendaIds);
  }, [garments, viewModel]);

  const invalidateLikedOutfits = useCallback(async (userId: string) => {
    await queryClient.invalidateQueries({
      queryKey: ["liked-outfits", userId],
    });
  }, []);

  const handleFeedback = useCallback(
    async (value: boolean) => {
      if (!viewModel) return;

      setFeedbackBusy(true);
      setFeedbackError(null);

      try {
        const { data } = await supabase.auth.getSession();
        const userId = data.session?.user.id;

        if (!userId) {
          throw new Error("Sesión no disponible");
        }

        await outfitFeedbackService.upsert(userId, viewModel.outfitId, value);
        setLiked(value);
        await invalidateLikedOutfits(userId);
        await queryClient.invalidateQueries({
          queryKey: ["outfit-detail", viewModel.outfitId],
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "No se pudo guardar el feedback";
        setFeedbackError(message);
      } finally {
        setFeedbackBusy(false);
      }
    },
    [viewModel, invalidateLikedOutfits],
  );

  const handleSave = useCallback(async () => {
    if (!viewModel || isExistingMode) return;

    setSaveBusy(true);
    setFeedbackError(null);

    try {
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user.id;

      if (!userId) {
        throw new Error("Sesión no disponible");
      }

      await outfitFeedbackService.upsert(userId, viewModel.outfitId, true);
      setLiked(true);
      await invalidateLikedOutfits(userId);

      clearSession();
      router.replace("/(tabs)/guardado");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo guardar el outfit";
      setFeedbackError(message);
    } finally {
      setSaveBusy(false);
    }
  }, [viewModel, isExistingMode, clearSession, invalidateLikedOutfits]);

  const handleBack = useCallback(() => {
    if (!isExistingMode) {
      clearSession();
    }
    router.back();
  }, [isExistingMode, clearSession]);

  const handleRegenerate = useCallback(() => {
    clearSession();
    router.replace("/(tabs)/generate");
  }, [clearSession]);

  if (isExistingMode) {
    if (detailLoading || garmentsLoading) {
      return (
        <View className="flex-1 items-center justify-center bg-white">
          <ActivityIndicator color="#B8794A" />
        </View>
      );
    }

    if (detailError || notFound || !viewModel) {
      return (
        <View
          className="flex-1 items-center justify-center bg-white px-6"
          style={{ paddingTop: insets.top }}
        >
          <Text className="text-center text-sm text-taupe">
            {detailError ?? "No encontramos este outfit."}
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-4 rounded-xl bg-camel px-5 py-3"
          >
            <Text className="font-semibold text-white">Volver</Text>
          </Pressable>
        </View>
      );
    }
  } else if (!viewModel) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#B8794A" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4">
        <Pressable
          onPress={handleBack}
          className="h-10 w-10 items-center justify-center rounded-full border border-sand bg-white"
        >
          <Ionicons name="arrow-back" size={22} color="#B8794A" />
        </Pressable>
        <Text className="text-xl font-semibold text-camel">Tu outfit</Text>
        {isExistingMode ? (
          <View className="w-16" />
        ) : (
          <Pressable onPress={handleRegenerate} className="px-2 py-1">
            <Text className="text-sm font-medium text-camel">Regenerar</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(450)}>
          <OutfitPhotoMosaic garments={outfitGarments} />
        </Animated.View>

        <Animated.View entering={FadeIn.delay(150).duration(400)} className="mt-5">
          <ContextChips contexto={viewModel.contexto} />
        </Animated.View>

        {viewModel.explicacion ? (
          <Animated.View
            entering={FadeIn.delay(250).duration(500)}
            className="mt-5 px-2"
          >
            <Text className="text-center text-base leading-7 text-taupe">
              {viewModel.explicacion}
            </Text>
          </Animated.View>
        ) : null}

        <Animated.View
          entering={SlideInRight.delay(350).duration(450)}
          className="mt-8"
        >
          <FeedbackBar
            liked={liked}
            disabled={feedbackBusy || saveBusy || garmentsLoading}
            onLike={() => handleFeedback(true)}
            onDislike={() => handleFeedback(false)}
          />
          {feedbackError ? (
            <Text className="mt-2 text-center text-sm text-red-600">
              {feedbackError}
            </Text>
          ) : null}
        </Animated.View>

        {!isExistingMode ? (
          <Animated.View entering={FadeIn.delay(500).duration(400)} className="mt-6">
            <Pressable
              onPress={handleSave}
              disabled={saveBusy || feedbackBusy}
              className="items-center rounded-full bg-camel py-4"
            >
              {saveBusy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-base font-semibold text-white">
                  Guardar en mi clóset
                </Text>
              )}
            </Pressable>
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  );
}
