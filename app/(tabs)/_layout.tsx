import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";

import { colors } from "@/lib/theme/colors";

type TabIconProps = {
  name: ComponentProps<typeof Ionicons>["name"];
  color: string;
  size?: number;
};

function TabIcon({ name, color, size = 24 }: TabIconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}

/** Tab bar principal: Home, Clóset y Generar. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.camel,
        tabBarInactiveTintColor: colors.taupe,
        tabBarStyle: {
          backgroundColor: colors.ivory,
          borderTopColor: colors.sand,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
        sceneStyle: {
          backgroundColor: colors.ivory,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <TabIcon name="home-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="closet"
        options={{
          title: "Clóset",
          tabBarIcon: ({ color }) => <TabIcon name="shirt-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="generate"
        options={{
          title: "Generar",
          tabBarIcon: ({ color }) => <TabIcon name="sparkles-outline" color={color} />,
        }}
      />
    </Tabs>
  );
}
