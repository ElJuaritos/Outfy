import { ScrollView, Text, View } from "react-native";

import type { ContextoOutfit } from "@/features/outfit-generator/types";

type ContextChipsProps = {
  contexto: ContextoOutfit;
};

/** Chips de contexto del outfit (clima, ocasión, hora). */
export function ContextChips({ contexto }: ContextChipsProps) {
  const chips = [
    contexto.clima?.condition,
    contexto.ocasion,
    contexto.hora,
  ].filter((value): value is string => Boolean(value?.trim()));

  if (chips.length === 0) return null;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View className="flex-row gap-2">
        {chips.map((chip) => (
          <View
            key={chip}
            className="rounded-full border border-sand bg-white px-4 py-2"
          >
            <Text className="text-sm font-medium text-camel">{chip}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
