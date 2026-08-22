import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/lib/theme/colors";

type CameraCapturePreviewProps = {
  uri: string;
  onConfirm: () => void;
  onRetake: () => void;
};

/** Vista previa post-captura con confirmación o retake. */
export function CameraCapturePreview({
  uri,
  onConfirm,
  onRetake,
}: CameraCapturePreviewProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-black">
      <Image
        source={{ uri }}
        contentFit="contain"
        style={{ flex: 1, width: "100%" }}
      />

      <View
        className="absolute bottom-0 left-0 right-0 flex-row gap-3 px-5"
        style={{ paddingBottom: insets.bottom + 24, paddingTop: 16 }}
      >
        <Pressable
          onPress={onRetake}
          className="flex-1 items-center rounded-full border border-white/40 bg-black/50 py-4"
        >
          <Text className="text-base font-semibold text-white">Volver a tomar</Text>
        </Pressable>
        <Pressable
          onPress={onConfirm}
          className="flex-1 items-center rounded-full bg-camel py-4"
        >
          <Text className="text-base font-semibold text-white">Usar esta foto</Text>
        </Pressable>
      </View>
    </View>
  );
}
