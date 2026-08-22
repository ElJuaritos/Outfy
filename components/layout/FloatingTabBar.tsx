import { Ionicons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  FLOATING_TAB_BAR_BOTTOM_GAP,
  FLOATING_TAB_BAR_HEIGHT,
} from "@/components/layout/tab-bar-metrics";
import { colors } from "@/lib/theme/colors";

type TabVisual = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  isCenter?: boolean;
};

const TAB_VISUALS: Record<string, TabVisual> = {
  home: { label: "Home", icon: "home-outline" },
  closet: { label: "Clóset", icon: "shirt-outline" },
  generate: { label: "Generar", icon: "add", isCenter: true },
  guardado: { label: "Guardado", icon: "bookmark-outline" },
  perfil: { label: "Perfil", icon: "person-outline" },
};

/** Tab bar flotante tipo cápsula — elevada y con espacio respecto al borde. */
export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: insets.bottom + FLOATING_TAB_BAR_BOTTOM_GAP,
      }}
    >
      <View
        className="flex-row items-center justify-between rounded-full border border-sand bg-white px-2"
        style={{
          height: FLOATING_TAB_BAR_HEIGHT,
          shadowColor: "#3D3835",
          shadowOpacity: 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const visual = TAB_VISUALS[route.name] ?? {
            label: route.name,
            icon: "ellipse-outline" as const,
          };

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          if (visual.isCenter) {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityState={{ selected: focused }}
                className="items-center justify-center px-1"
                style={{ marginTop: -18 }}
              >
                <View
                  className="h-14 w-14 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: colors.camel,
                    shadowColor: colors.camel,
                    shadowOpacity: 0.28,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 4 },
                    elevation: 6,
                  }}
                >
                  <Ionicons name="add" size={30} color={colors.white} />
                </View>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              className="min-w-[56px] flex-1 items-center justify-center py-1"
            >
              <View
                className={`items-center justify-center rounded-2xl px-3 py-1.5 ${
                  focused ? "bg-cream" : "bg-transparent"
                }`}
              >
                <Ionicons
                  name={visual.icon}
                  size={20}
                  color={focused ? colors.camel : colors.taupe}
                />
              </View>
              <Text
                className={`mt-0.5 text-[10px] font-medium ${
                  focused ? "text-camel" : "text-taupe"
                }`}
              >
                {visual.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
