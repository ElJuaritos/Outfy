import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, SlideInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FeedbackBar } from "@/components/outfit/FeedbackBar";
import { FlatLayComposition } from "@/components/outfit/FlatLayComposition";
import { outfitFeedbackService } from "@/features/outfit-generator/services/outfit-feedback-service";
import {
  resolveGarmentsByIds,
  useAllGarments,
} from "@/features/wardrobe/hooks/use-all-garments";
import { supabase } from "@/lib/supabase/client";
import { useOutfitSessionStore } from "@/stores/outfitSessionStore";

/** Resultado del outfit — flat-lay, explicación IA, feedback y guardado. */
export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const session = useOutfitSessionStore((s) => s.session);
  const clearSession = useOutfitSessionStore((s) => s.clearSession);
  const { garments, isLoading } = useAllGarments();

  const [liked, setLiked] = useState<boolean | null>(null);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      router.replace("/(tabs)/generate");
    }
  }, [session]);

  const outfitGarments = useMemo(() => {
    if (!session) return [];
    return resolveGarmentsByIds(garments, session.prendaIds);
  }, [garments, session]);

  const handleFeedback = useCallback(
    async (value: boolean) => {
      if (!session) return;

      setFeedbackBusy(true);
      setFeedbackError(null);

      try {
        const { data } = await supabase.auth.getSession();
        const userId = data.session?.user.id;

        if (!userId) {
          throw new Error("Sesión no disponible");
        }

        await outfitFeedbackService.upsert(userId, session.outfitId, value);
        setLiked(value);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "No se pudo guardar el feedback";
        setFeedbackError(message);
      } finally {
        setFeedbackBusy(false);
      }
    },
    [session],
  );

  const handleSave = useCallback(() => {
    Alert.alert(
      "Outfit guardado",
      "Tu combinación ya está en tu historial.",
      [
        {
          text: "Listo",
          onPress: () => {
            clearSession();
            router.replace("/(tabs)/home");
          },
        },
      ],
    );
  }, [clearSession]);

  const handleBack = useCallback(() => {
    clearSession();
    router.back();
  }, [clearSession]);

  if (!session) {
    return (
      <View className="flex-1 items-center justify-center bg-ivory">
        <ActivityIndicator color="#B8794A" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-ivory" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-5 pb-2 pt-4">
        <Pressable
          onPress={handleBack}
          className="mr-3 h-10 w-10 items-center justify-center rounded-full border border-sand bg-white"
        >
          <Ionicons name="arrow-back" size={22} color="#B8794A" />
        </Pressable>
        <Text className="text-xl font-semibold text-camel">Tu outfit</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <FlatLayComposition garments={outfitGarments} />

        <Animated.View
          entering={FadeIn.delay(200).duration(500)}
          className="mt-5 rounded-2xl border border-sand bg-white p-4"
        >
          <Text className="mb-2 text-sm font-medium text-camel">
            Por qué esta combinación
          </Text>
          <Text className="text-sm leading-6 text-taupe">
            {session.explicacion}
          </Text>
        </Animated.View>

        <Animated.View
          entering={SlideInRight.delay(350).duration(450)}
          className="mt-5"
        >
          <Text className="mb-3 text-sm font-medium text-taupe">
            ¿Te gusta esta combinación?
          </Text>
          <FeedbackBar
            liked={liked}
            disabled={feedbackBusy || isLoading}
            onLike={() => handleFeedback(true)}
            onDislike={() => handleFeedback(false)}
          />
          {feedbackError ? (
            <Text className="mt-2 text-sm text-red-600">{feedbackError}</Text>
          ) : null}
        </Animated.View>

        <Animated.View entering={FadeIn.delay(500).duration(400)} className="mt-6">
          <Pressable
            onPress={handleSave}
            className="items-center rounded-xl bg-camel py-4"
          >
            <Text className="text-base font-semibold text-ivory">
              Guardar outfit
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
