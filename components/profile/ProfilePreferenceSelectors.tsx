import { Pressable, Text, View } from "react-native";

import {
  SIZE_OPTIONS,
  STYLE_OPTIONS,
  type SizeOption,
  type StyleOption,
} from "@/features/auth/constants/preferences";

type StyleChipSelectorProps = {
  value: StyleOption[];
  onChange: (value: StyleOption[]) => void;
};

function toggleValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

/** Chips multi-selección de estilos del perfil. */
export function StyleChipSelector({ value, onChange }: StyleChipSelectorProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {STYLE_OPTIONS.map((option) => {
        const selected = value.includes(option);
        return (
          <Pressable
            key={option}
            onPress={() => onChange(toggleValue(value, option))}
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
  );
}

type SizeChipSelectorProps = {
  value: SizeOption;
  onChange: (value: SizeOption) => void;
};

/** Selector segmentado de talla habitual. */
export function SizeChipSelector({ value, onChange }: SizeChipSelectorProps) {
  return (
    <View className="flex-row rounded-full bg-cream p-1">
      {SIZE_OPTIONS.map((option) => {
        const selected = value === option;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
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
  );
}
