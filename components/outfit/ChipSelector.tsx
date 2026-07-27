import { Pressable, ScrollView, Text, View } from "react-native";

type ChipSelectorProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
};

/** Grupo de chips seleccionables para contexto de outfit. */
export function ChipSelector<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChipSelectorProps<T>) {
  return (
    <View className="mb-5">
      <Text className="mb-2 text-sm font-medium text-taupe">{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {options.map((option) => {
            const selected = value === option;
            return (
              <Pressable
                key={option}
                onPress={() => onChange(option)}
                className={`rounded-full border px-4 py-2 ${
                  selected
                    ? "border-camel bg-cream"
                    : "border-sand bg-white"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    selected ? "text-camel" : "text-taupe"
                  }`}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
