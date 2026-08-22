import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { colors } from "@/lib/theme/colors";

type CameraIconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
};

/** Botón circular para controles superiores de la cámara. */
export function CameraIconButton({
  icon,
  onPress,
  active,
  disabled,
}: CameraIconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`h-11 w-11 items-center justify-center rounded-full ${
        active ? "bg-camel" : "bg-black/40"
      }`}
    >
      <Ionicons
        name={icon}
        size={22}
        color={active ? colors.white : colors.ivory}
      />
    </Pressable>
  );
}

type CameraCaptureButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

/** Botón central de captura de foto. */
export function CameraCaptureButton({ onPress, disabled }: CameraCaptureButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className="h-20 w-20 items-center justify-center rounded-full border-4 border-white/90"
    >
      <View className="h-16 w-16 rounded-full bg-white" />
    </Pressable>
  );
}
