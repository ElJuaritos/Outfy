import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AUTH_ROUTES } from "@/features/auth/constants";
import {
  SIZE_OPTIONS,
  STYLE_OPTIONS,
  TONE_OPTIONS,
  type SizeOption,
  type StyleOption,
  type ToneOptionId,
} from "@/features/auth/constants/preferences";
import { profileService } from "@/features/auth/services/profile-service";
import { supabase } from "@/lib/supabase/client";
import { colors } from "@/lib/theme/colors";

function toggleValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

/** Preferencias de estilo — Paso 2 de 3 del onboarding. */
export default function PreferenciasScreen() {
  const insets = useSafeAreaInsets();
  const [estilos, setEstilos] = useState<StyleOption[]>(["Casual", "Minimalista"]);
  const [tonos, setTonos] = useState<ToneOptionId[]>(["negro", "nude"]);
  const [talla, setTalla] = useState<SizeOption>("M");
  const [isBusy, setIsBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!cancelled && !data.session) {
        router.replace(AUTH_ROUTES.login);
        return;
      }
      if (!cancelled) setChecking(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleContinue = useCallback(async () => {
    setError(null);

    if (estilos.length === 0) {
      setError("Elige al menos un estilo.");
      return;
    }
    if (tonos.length === 0) {
      setError("Elige al menos un tono favorito.");
      return;
    }

    setIsBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user.id;
      if (!userId) {
        router.replace(AUTH_ROUTES.login);
        return;
      }

      await profileService.upsertPreferences(userId, {
        estilos,
        tonosFavoritos: tonos,
        talla,
      });

      router.replace("/listo");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron guardar");
    } finally {
      setIsBusy(false);
    }
  }, [estilos, tonos, talla]);

  if (checking) {
    return (
      <View
        className="flex-1 items-center justify-center bg-white"
        style={{ backgroundColor: colors.white }}
      >
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-white"
      style={{
        backgroundColor: colors.white,
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pb-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6 flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={24} color={colors.camel} />
          </Pressable>
          <Text className="text-sm text-taupe">Paso 2 de 3</Text>
        </View>

        <Text className="text-3xl font-semibold text-camel">
          Cuéntanos tus gustos
        </Text>
        <Text className="mt-2 text-base text-taupe">
          Así personalizamos tus recomendaciones de outfit
        </Text>

        <Text className="mb-3 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Tu estilo
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {STYLE_OPTIONS.map((option) => {
            const selected = estilos.includes(option);
            return (
              <Pressable
                key={option}
                onPress={() => setEstilos((prev) => toggleValue(prev, option))}
                className={`rounded-full px-4 py-2.5 ${
                  selected ? "bg-camel" : "bg-cream"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    selected ? "text-white" : "text-taupe"
                  }`}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text className="mb-3 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Tonos favoritos
        </Text>
        <View className="flex-row gap-3">
          {TONE_OPTIONS.map((tone) => {
            const selected = tonos.includes(tone.id);
            return (
              <Pressable
                key={tone.id}
                onPress={() => setTonos((prev) => toggleValue(prev, tone.id))}
                accessibilityLabel={tone.label}
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? colors.camel : colors.sand,
                  padding: 2,
                }}
              >
                <View
                  className="h-full w-full rounded-full"
                  style={{
                    backgroundColor: tone.hex,
                    borderWidth: tone.id === "blanco" ? 1 : 0,
                    borderColor: colors.sand,
                  }}
                />
              </Pressable>
            );
          })}
        </View>

        <Text className="mb-3 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Talla habitual
        </Text>
        <View className="flex-row rounded-full bg-cream p-1">
          {SIZE_OPTIONS.map((option) => {
            const selected = talla === option;
            return (
              <Pressable
                key={option}
                onPress={() => setTalla(option)}
                className={`flex-1 items-center rounded-full py-3 ${
                  selected ? "bg-camel" : "bg-transparent"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selected ? "text-white" : "text-taupe"
                  }`}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-8 flex-row items-center justify-center gap-2">
          <View className="h-2 w-2 rounded-full bg-sand" />
          <View className="h-2 w-6 rounded-full bg-camel" />
          <View className="h-2 w-2 rounded-full bg-sand" />
        </View>

        {error ? (
          <Text className="mt-4 text-center text-sm text-red-600">{error}</Text>
        ) : null}

        <Pressable
          onPress={handleContinue}
          disabled={isBusy}
          className="mt-6 items-center rounded-full bg-camel py-4"
        >
          {isBusy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text className="text-base font-semibold text-white">Continuar</Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
