import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

type ProfileMenuRowProps = {
  label: string;
  onPress: () => void;
  isLast?: boolean;
};

/** Fila del menú de configuración del perfil. */
export function ProfileMenuRow({ label, onPress, isLast }: ProfileMenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-between px-4 py-4 ${
        isLast ? "" : "border-b border-sand"
      }`}
    >
      <Text className="text-base text-camel">{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#A08D82" />
    </Pressable>
  );
}

type ProfileMenuListProps = {
  children: ReactNode;
};

/** Contenedor blanco del menú de perfil. */
export function ProfileMenuList({ children }: ProfileMenuListProps) {
  return (
    <View className="overflow-hidden rounded-2xl border border-sand bg-white">
      {children}
    </View>
  );
}
