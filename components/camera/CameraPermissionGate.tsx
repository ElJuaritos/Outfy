import { ActivityIndicator, Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { CameraPermissionState } from "@/features/wardrobe/services/camera-permission-service";
import { colors } from "@/lib/theme/colors";

type CameraPermissionGateProps = {
  state: CameraPermissionState;
  onRequestPermission: () => void;
  onClose: () => void;
};

/** Pantalla de permisos de cámara — carga, solicitud y denegado. */
export function CameraPermissionGate({
  state,
  onRequestPermission,
  onClose,
}: CameraPermissionGateProps) {
  const insets = useSafeAreaInsets();

  if (state === "loading") {
    return (
      <View
        className="flex-1 items-center justify-center bg-black"
        style={{ paddingTop: insets.top }}
      >
        <ActivityIndicator color={colors.camel} size="large" />
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-black px-6"
      style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
    >
      <Pressable onPress={onClose} className="mb-8 self-start px-2 py-2">
        <Text className="text-base font-medium text-white">Cerrar</Text>
      </Pressable>

      <View className="flex-1 justify-center">
        <Text className="text-2xl font-semibold text-white">
          {state === "denied"
            ? "Permiso de cámara denegado"
            : "Necesitamos acceso a la cámara"}
        </Text>
        <Text className="mt-3 text-base leading-6 text-white/80">
          {state === "denied"
            ? "Para fotografiar prendas, activa la cámara en los ajustes del sistema."
            : "Outfy usa la cámara para capturar fotos de tus prendas dentro de la app."}
        </Text>

        {state === "undetermined" ? (
          <Pressable
            onPress={onRequestPermission}
            className="mt-8 items-center rounded-full bg-camel py-4"
          >
            <Text className="text-base font-semibold text-white">Permitir cámara</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => void Linking.openSettings()}
            className="mt-8 items-center rounded-full bg-camel py-4"
          >
            <Text className="text-base font-semibold text-white">Abrir ajustes</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
