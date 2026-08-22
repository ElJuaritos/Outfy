import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { CameraCapturePreview } from "@/components/camera/CameraCapturePreview";
import { CameraPermissionGate } from "@/components/camera/CameraPermissionGate";
import { GarmentCameraView } from "@/components/camera/GarmentCameraView";
import {
  cancelCameraSession,
  completeCameraCapture,
  hasActiveCameraSession,
} from "@/features/wardrobe/services/camera-capture-session";
import {
  getCameraPermissionState,
  requestCameraPermission,
  type CameraPermissionState,
} from "@/features/wardrobe/services/camera-permission-service";

type CaptureStep = "permission" | "live" | "preview";

/** Ruta full-screen — captura de prenda con cámara dedicada. */
export default function CameraCaptureScreen() {
  const [step, setStep] = useState<CaptureStep>("permission");
  const [permissionState, setPermissionState] =
    useState<CameraPermissionState>("loading");
  const [capturedUri, setCapturedUri] = useState<string | null>(null);

  useEffect(() => {
    if (!hasActiveCameraSession()) {
      router.back();
      return;
    }

    void (async () => {
      const state = await getCameraPermissionState();
      setPermissionState(state);
      setStep(state === "granted" ? "live" : "permission");
    })();
  }, []);

  const handleClose = useCallback(() => {
    cancelCameraSession();
    router.back();
  }, []);

  const handleRequestPermission = useCallback(async () => {
    const state = await requestCameraPermission();
    setPermissionState(state);
    if (state === "granted") {
      setStep("live");
    } else {
      setPermissionState(state);
      setStep("permission");
    }
  }, []);

  const handleCapture = useCallback((uri: string) => {
    setCapturedUri(uri);
    setStep("preview");
  }, []);

  const handleRetake = useCallback(() => {
    setCapturedUri(null);
    setStep("live");
  }, []);

  const handleConfirm = useCallback(() => {
    if (!capturedUri) return;

    completeCameraCapture({ uri: capturedUri, mimeType: "image/jpeg" });
    router.back();
  }, [capturedUri]);

  if (step === "permission" && permissionState !== "granted") {
    return (
      <CameraPermissionGate
        state={permissionState}
        onRequestPermission={() => void handleRequestPermission()}
        onClose={handleClose}
      />
    );
  }

  if (step === "preview" && capturedUri) {
    return (
      <CameraCapturePreview
        uri={capturedUri}
        onConfirm={handleConfirm}
        onRetake={handleRetake}
      />
    );
  }

  return (
    <View className="flex-1 bg-black">
      <GarmentCameraView onCapture={handleCapture} onClose={handleClose} />
    </View>
  );
}
