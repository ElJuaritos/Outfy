import { useLocalSearchParams } from "expo-router";
import { Text } from "react-native";

import { ScreenShell } from "@/components/layout/ScreenShell";

/** Detalle de prenda — stack dinámico por id. */
export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenShell title="Detalle">
      <Text className="mt-2 text-base text-taupe">ID: {id}</Text>
    </ScreenShell>
  );
}
