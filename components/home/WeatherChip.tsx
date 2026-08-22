import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import type { WeatherSnapshot } from "@/features/weather/types";
import { formatWeatherLabel } from "@/features/weather/utils/weather-format";
import { colors } from "@/lib/theme/colors";

type WeatherChipProps = {
  weather?: WeatherSnapshot;
  isLoading?: boolean;
};

/** Chip de clima actual para el header del home. */
export function WeatherChip({ weather, isLoading }: WeatherChipProps) {
  if (isLoading || !weather) {
    return (
      <View className="self-start rounded-full border border-sand bg-white px-3 py-1.5">
        <Text className="text-xs text-taupe">Cargando clima…</Text>
      </View>
    );
  }

  return (
    <View className="flex-row items-center self-start gap-1.5 rounded-full border border-sand bg-white px-3 py-1.5">
      <Ionicons name="cloud-outline" size={14} color={colors.camel} />
      <Text className="text-xs font-medium text-camel">
        {formatWeatherLabel(weather)}
      </Text>
    </View>
  );
}
