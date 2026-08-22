import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import { ChipSelector } from "@/components/outfit/ChipSelector";
import { WeatherClimaField } from "@/components/outfit/WeatherClimaField";
import { tabContentBottomPadding } from "@/components/layout/tab-bar-metrics";
import {
  HORA_OPTIONS,
  MIN_GARMENTS_TO_GENERATE,
  OCASION_OPTIONS,
  type ClimaOption,
  type HoraOption,
  type OcasionOption,
} from "@/features/outfit-generator/constants";
import { useGenerarOutfit } from "@/features/outfit-generator/hooks/use-generar-outfit";
import { outfitService } from "@/features/outfit-generator/services/outfit-service";
import type { ContextoOutfit } from "@/features/outfit-generator/types";
import { useAllGarments } from "@/features/wardrobe/hooks/use-all-garments";
import { useWeather } from "@/features/weather/hooks/use-weather";
import type { WeatherSnapshot } from "@/features/weather/types";
import { mapWeatherToClimaOption } from "@/features/weather/utils/weather-format";
import { colors } from "@/lib/theme/colors";
import { supabase } from "@/lib/supabase/client";
import { useOutfitSessionStore } from "@/stores/outfitSessionStore";

function buildContexto(
  climaOption: ClimaOption,
  ocasion: OcasionOption,
  hora: HoraOption,
  weather: WeatherSnapshot | undefined,
  isManualClima: boolean,
): ContextoOutfit {
  return {
    clima: {
      condition: isManualClima ? climaOption : (weather?.condition ?? climaOption),
      temperatureC: weather?.temperatureC,
      location: weather?.location,
    },
    ocasion,
    hora,
  };
}

/** Pantalla de generación — contexto obligatorio + IA con prendas locales. */
export default function GenerateScreen() {
  const insets = useSafeAreaInsets();
  const { garments, isLoading: garmentsLoading, error: garmentsError } =
    useAllGarments();
  const { weather, isLoading: weatherLoading, error: weatherError } = useWeather();
  const { generarOutfitAsync, isLoading, isError, error, reset } =
    useGenerarOutfit();
  const setSession = useOutfitSessionStore((s) => s.setSession);

  const [isManualClima, setIsManualClima] = useState(false);
  const [manualClima, setManualClima] = useState<ClimaOption | null>(null);
  const [ocasion, setOcasion] = useState<OcasionOption | null>(null);
  const [hora, setHora] = useState<HoraOption | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const autoClima = useMemo(
    () => (weather ? mapWeatherToClimaOption(weather) : null),
    [weather],
  );

  const effectiveClima = isManualClima ? manualClima : autoClima;

  const climaReady = isManualClima ? Boolean(manualClima) : Boolean(weather);

  const contextComplete = Boolean(climaReady && ocasion && hora && effectiveClima);
  const hasEnoughGarments = garments.length >= MIN_GARMENTS_TO_GENERATE;
  const canGenerate =
    contextComplete && hasEnoughGarments && !isLoading && Boolean(effectiveClima);

  const handleGenerate = useCallback(async () => {
    if (!effectiveClima || !ocasion || !hora) return;

    setSubmitError(null);
    reset();

    if (!hasEnoughGarments) {
      setSubmitError(
        `Agrega al menos ${MIN_GARMENTS_TO_GENERATE} prendas a tu clóset.`,
      );
      return;
    }

    try {
      const contexto = buildContexto(
        effectiveClima,
        ocasion,
        hora,
        weather,
        isManualClima,
      );
      const result = await generarOutfitAsync({ prendas: garments, contexto });

      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;

      if (!userId) {
        throw new Error("Sesión no disponible. Reinicia la app.");
      }

      const outfitId = await outfitService.create(userId, {
        garmentIds: result.prendaIds,
        contexto,
        explicacion: result.explicacion,
      });

      setSession({
        outfitId,
        prendaIds: result.prendaIds,
        explicacion: result.explicacion,
        contexto,
      });

      router.push("/result");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo generar el outfit";
      setSubmitError(message);
    }
  }, [
    effectiveClima,
    ocasion,
    hora,
    weather,
    isManualClima,
    hasEnoughGarments,
    garments,
    generarOutfitAsync,
    reset,
    setSession,
  ]);

  const displayError =
    submitError ?? (isError && error instanceof Error ? error.message : null);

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
        <Text className="text-2xl font-semibold text-camel">Generar outfit</Text>
        <Text className="mt-1 text-sm text-taupe">
          Cuéntanos el contexto de hoy y la IA combinará prendas de tu clóset.
        </Text>

        {garmentsError ? (
          <Text className="mt-3 text-sm text-red-600">{garmentsError}</Text>
        ) : null}

        {!garmentsLoading && !hasEnoughGarments ? (
          <View className="mt-4 rounded-xl border border-sand bg-white p-4">
            <Text className="text-sm text-taupe">
              Necesitas al menos {MIN_GARMENTS_TO_GENERATE} prendas en tu
              clóset para generar un outfit.
            </Text>
          </View>
        ) : null}

        <View className="mt-6">
          <WeatherClimaField
            weather={weather}
            isLoading={weatherLoading}
            error={weatherError}
            isManual={isManualClima}
            manualValue={manualClima}
            onEnableManual={() => setIsManualClima(true)}
            onUseAuto={() => {
              setIsManualClima(false);
              setManualClima(null);
            }}
            onManualChange={setManualClima}
          />
          <ChipSelector
            label="Ocasión *"
            options={OCASION_OPTIONS}
            value={ocasion}
            onChange={setOcasion}
          />
          <ChipSelector
            label="Hora del día *"
            options={HORA_OPTIONS}
            value={hora}
            onChange={setHora}
          />
        </View>

        {!contextComplete ? (
          <Text className="mb-4 text-xs text-taupe">
            Completa clima, ocasión y hora para continuar.
          </Text>
        ) : null}

        {displayError ? (
          <Text className="mb-4 text-sm text-red-600">{displayError}</Text>
        ) : null}

        <Pressable
          onPress={handleGenerate}
          disabled={!canGenerate}
          className={`flex-row items-center justify-center rounded-xl py-4 ${
            canGenerate ? "bg-camel" : "bg-sand"
          }`}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF8F0" />
          ) : (
            <Text className="text-base font-semibold text-ivory">
              Generar outfit
            </Text>
          )}
        </Pressable>

        {isLoading ? (
          <Text className="mt-3 text-center text-sm text-taupe">
            La IA está combinando tus prendas…
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
