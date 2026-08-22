import { Pressable, Text, View } from "react-native";

import type { GarmentFit } from "@/features/wardrobe/types";
import { FIT_OPTIONS } from "@/features/wardrobe/constants";

type FitChipSelectorProps = {
  value?: GarmentFit | null;
  onChange: (value: GarmentFit) => void;
};

/** Selector de corte de prenda — skinny / normal / oversize. */
export function FitChipSelector({ value, onChange }: FitChipSelectorProps) {
  return (
    <View className="flex-row gap-2">
      {FIT_OPTIONS.map((option) => {
        const selected = value === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            className={`flex-1 rounded-full py-2.5 ${
              selected ? "bg-camel" : "bg-cream"
            }`}
          >
            <Text
              className={`text-center text-sm font-medium ${
                selected ? "text-white" : "text-taupe"
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
