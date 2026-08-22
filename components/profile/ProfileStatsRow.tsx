import { Text, View } from "react-native";

import type { ProfileStats } from "@/features/profile/services/profile-stats-service";

type ProfileStatsRowProps = {
  stats: ProfileStats;
};

/** Fila de estadísticas del perfil — prendas, outfits, días activa. */
export function ProfileStatsRow({ stats }: ProfileStatsRowProps) {
  return (
    <View className="flex-row gap-3">
      <StatCard value={stats.garmentCount} label="Prendas" />
      <StatCard value={stats.likedOutfitCount} label="Outfits" />
      <StatCard value={stats.activeDays} label="Días activa" />
    </View>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1 items-center rounded-2xl border border-sand bg-white px-3 py-4">
      <Text className="text-2xl font-semibold text-camel">{value}</Text>
      <Text className="mt-1 text-center text-xs text-taupe">{label}</Text>
    </View>
  );
}
