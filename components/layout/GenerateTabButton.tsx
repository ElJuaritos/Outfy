import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";

import { colors } from "@/lib/theme/colors";

/** Botón central destacado del tab Generar. */
export function GenerateTabButton({ onPress, accessibilityState }: BottomTabBarButtonProps) {
  const focused = accessibilityState?.selected;

  return (
    <Pressable
      onPress={onPress}
      className="top-[-14px] items-center justify-center"
      accessibilityRole="button"
      accessibilityState={accessibilityState}
    >
      <View
        className="h-14 w-14 items-center justify-center rounded-full shadow-sm"
        style={{
          backgroundColor: focused ? colors.camel : colors.camel,
          shadowColor: colors.camel,
          shadowOpacity: 0.25,
          shadowRadius: 6,
          elevation: 4,
        }}
      >
        <Ionicons name="add" size={30} color={colors.ivory} />
      </View>
    </Pressable>
  );
}
