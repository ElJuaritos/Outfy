import {
  CameraView,
  type CameraType,
  type FlashMode,
} from "expo-camera";
import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  CAMERA_CAPTURE_QUALITY,
  CAMERA_PREVIEW_RATIO,
} from "@/features/wardrobe/constants/camera";
import { colors } from "@/lib/theme/colors";

import { CameraCaptureButton, CameraIconButton } from "./CameraControls";

type GarmentCameraViewProps = {
  onCapture: (uri: string) => void;
  onClose: () => void;
};

/** Vista en vivo de la cámara con overlay 3:4 y controles de captura. */
export function GarmentCameraView({ onCapture, onClose }: GarmentCameraViewProps) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [isReady, setIsReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  const toggleFacing = useCallback(() => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }, []);

  const toggleFlash = useCallback(() => {
    setFlash((current) => (current === "off" ? "on" : "off"));
  }, []);

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || !isReady || isCapturing) return;

    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: CAMERA_CAPTURE_QUALITY,
      });

      if (photo?.uri) {
        onCapture(photo.uri);
      }
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, isReady, onCapture]);

  return (
    <View className="flex-1 bg-black">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={facing}
        flash={flash}
        ratio={CAMERA_PREVIEW_RATIO}
        onCameraReady={() => setIsReady(true)}
      />

      {/* Overlay guía 3:4 */}
      <View className="pointer-events-none absolute inset-0 items-center justify-center px-8">
        <View className="aspect-[3/4] w-full rounded-3xl border-2 border-white/50" />
      </View>

      <View
        className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-5"
        style={{ paddingTop: insets.top + 8 }}
      >
        <CameraIconButton icon="close" onPress={onClose} />
        <View className="flex-row gap-3">
          <CameraIconButton
            icon={flash === "on" ? "flash" : "flash-off"}
            onPress={toggleFlash}
            active={flash === "on"}
          />
          <CameraIconButton icon="camera-reverse" onPress={toggleFacing} />
        </View>
      </View>

      <View
        className="absolute bottom-0 left-0 right-0 items-center"
        style={{ paddingBottom: insets.bottom + 32 }}
      >
        {!isReady ? (
          <ActivityIndicator color={colors.camel} />
        ) : (
          <CameraCaptureButton onPress={handleCapture} disabled={isCapturing} />
        )}
        <Text className="mt-4 text-sm text-white/70">Encuadra la prenda dentro del marco</Text>
      </View>
    </View>
  );
}
