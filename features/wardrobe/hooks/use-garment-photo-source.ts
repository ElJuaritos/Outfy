import { router } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

import { CAMERA_CAPTURE_ROUTE } from "../constants/camera";
import { startCameraSession } from "../services/camera-capture-session";
import {
  ensureGalleryPermission,
  pickFromGallery,
  type PickedImage,
} from "../services/image-picker-service";

type PhotoPickedHandler = (uri: string, mimeType: string) => void | Promise<void>;

/** Hook compartido — sheet cámara custom / galería para alta y edición. */
export function useGarmentPhotoSource(onPicked: PhotoPickedHandler) {
  const [isSourceSheetOpen, setIsSourceSheetOpen] = useState(false);
  const [isPicking, setIsPicking] = useState(false);

  const openSourceSheet = useCallback(() => {
    setIsSourceSheetOpen(true);
  }, []);

  const closeSourceSheet = useCallback(() => {
    setIsSourceSheetOpen(false);
  }, []);

  const deliverPicked = useCallback(
    async (picked: PickedImage) => {
      setIsPicking(true);
      try {
        await onPicked(picked.uri, picked.mimeType ?? "image/jpeg");
      } finally {
        setIsPicking(false);
      }
    },
    [onPicked],
  );

  const openCustomCamera = useCallback(() => {
    closeSourceSheet();
    startCameraSession((image) => {
      void deliverPicked(image);
    });
    router.push(CAMERA_CAPTURE_ROUTE);
  }, [closeSourceSheet, deliverPicked]);

  const pickFromGalleryFlow = useCallback(async () => {
    closeSourceSheet();
    setIsPicking(true);
    try {
      const granted = await ensureGalleryPermission();
      if (!granted) {
        Alert.alert(
          "Permiso necesario",
          "Activa el acceso a fotos para elegir una imagen de la galería.",
        );
        return;
      }

      const picked = await pickFromGallery();
      if (!picked) return;

      await deliverPicked(picked);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "No se pudo abrir la galería",
      );
    } finally {
      setIsPicking(false);
    }
  }, [closeSourceSheet, deliverPicked]);

  return {
    isSourceSheetOpen,
    isPicking,
    openSourceSheet,
    closeSourceSheet,
    openCustomCamera,
    pickFromGalleryFlow,
  };
}
