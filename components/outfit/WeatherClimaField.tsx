import { Pressable, Text, View } from "react-native";

import { ChipSelector } from "@/components/outfit/ChipSelector";
import {
  CLIMA_OPTIONS,
  type ClimaOption,
} from "@/features/outfit-generator/constants";
import type { WeatherSnapshot } from "@/features/weather/types";
import { formatWeatherLabel } from "@/features/weather/utils/weather-format";

type WeatherClimaFieldProps = {
  weather?: WeatherSnapshot;
  isLoading?: boolean;
  error?: string | null;
  isManual: boolean;
  manualValue: ClimaOption | null;
  onEnableManual: () => void;
  onUseAuto: () => void;
  onManualChange: (value: ClimaOption) => void;
};

/** Clima auto-detectado con opción de override manual. */
export function WeatherClimaField({
  weather,
  isLoading,
  error,
  isManual,
  manualValue,
  onEnableManual,
  onUseAuto,
  onManualChange,
}: WeatherClimaFieldProps) {
  if (isManual) {
    return (
      <View className="mb-5">
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-sm font-medium text-taupe">Clima *</Text>
          {weather ? (
            <Pressable onPress={onUseAuto}>
              <Text className="text-xs font-medium text-camel">Usar clima actual</Text>
            </Pressable>
          ) : null}
        </View>
        <ChipSelector
          label=""
          options={CLIMA_OPTIONS}
          value={manualValue}
          onChange={onManualChange}
        />
      </View>
    );
  }

  return (
    <View className="mb-5">
      <Text className="mb-2 text-sm font-medium text-taupe">Clima *</Text>

      {isLoading ? (
        <View className="rounded-full border border-sand bg-white px-4 py-3">
          <Text className="text-sm text-taupe">Detectando clima…</Text>
        </View>
      ) : weather ? (
        <View>
          <View className="self-start rounded-full border border-camel bg-cream px-4 py-2.5">
            <Text className="text-sm font-medium text-camel">
              {formatWeatherLabel(weather)}
            </Text>
          </View>
          <Pressable onPress={onEnableManual} className="mt-2 self-start py-1">
            <Text className="text-xs font-medium text-taupe">
              Cambiar manualmente
            </Text>
          </Pressable>
        </View>
      ) : (
        <View>
          <Text className="mb-2 text-xs text-red-600">
            {error ?? "No se pudo obtener el clima"}
          </Text>
          <Pressable onPress={onEnableManual} className="self-start py-1">
            <Text className="text-sm font-medium text-camel">
              Elegir clima manualmente
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
