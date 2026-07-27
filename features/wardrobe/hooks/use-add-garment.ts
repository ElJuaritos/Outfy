import { useCallback, useState } from "react";
import { Alert } from "react-native";

import { useClasificarPrenda } from "@/features/vision/hooks/use-clasificar-prenda";
import { mapClasificacionToGarmentFields } from "@/features/vision/types";
import { generateUuid } from "@/lib/utils/id";
import { readImageAsBase64 } from "@/lib/utils/image-base64";
import { supabase } from "@/lib/supabase/client";

import type { GarmentInput } from "../types";
import { garmentService } from "../services/garment-service";
import { uploadGarmentImage } from "../services/garment-storage-service";
import {
  ensureMediaPermissions,
  pickFromCamera,
  pickFromGallery,
} from "../services/image-picker-service";

export type GarmentDraft = GarmentInput & {
  localUri: string;
  mimeType?: string;
};

type AddGarmentStep = "idle" | "uploading" | "classifying" | "review" | "saving";

/** Orquesta picker → storage → IA → confirmación → PowerSync. */
export function useAddGarment() {
  const [step, setStep] = useState<AddGarmentStep>("idle");
  const [draft, setDraft] = useState<GarmentDraft | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [classificationFailed, setClassificationFailed] = useState(false);
  const [flowError, setFlowError] = useState<string | null>(null);

  const {
    clasificarPrendaAsync,
    isLoading: isClassifying,
    reset: resetClassification,
  } = useClasificarPrenda();

  const reset = useCallback(() => {
    setStep("idle");
    setDraft(null);
    setDraftId(null);
    setFlowError(null);
    setClassificationFailed(false);
    resetClassification();
  }, [resetClassification]);

  const processPickedImage = useCallback(
    async (localUri: string, mimeType?: string) => {
      setFlowError(null);

      const {
        data: { session },
      } = await supabase.auth.getSession();
      const userId = session?.user.id;
      if (!userId) {
        setFlowError("Inicia sesión para agregar prendas.");
        return;
      }

      const garmentId = generateUuid();
      setDraftId(garmentId);

      try {
        setStep("uploading");
        const { base64, mediaType: resolvedMime } = await readImageAsBase64(
          localUri,
          mimeType ?? "image/jpeg",
        );

        setStep("classifying");

        const [imageUrl, classificationResult] = await Promise.all([
          uploadGarmentImage(userId, garmentId, localUri, resolvedMime),
          clasificarPrendaAsync({
            imagenBase64: base64,
            mediaType: resolvedMime,
          }).catch(() => null),
        ]);

        const baseDraft: GarmentDraft = {
          localUri,
          mimeType: resolvedMime,
          imageUrl,
          tipo: "",
          colores: [],
          temporada: "",
          estilo: "",
        };

        if (classificationResult) {
          const mapped = mapClasificacionToGarmentFields(classificationResult);
          setClassificationFailed(false);
          setDraft({
            ...baseDraft,
            tipo: mapped.tipo,
            colores: mapped.colores,
            temporada: mapped.temporada ?? "",
            estilo: mapped.estilo ?? "",
          });
        } else {
          setClassificationFailed(true);
          setDraft(baseDraft);
        }

        setStep("review");
      } catch (error) {
        setFlowError(
          error instanceof Error ? error.message : "Error al procesar la imagen",
        );
        setStep("idle");
      }
    },
    [clasificarPrendaAsync],
  );

  const pickAndProcess = useCallback(
    async (source: "camera" | "gallery") => {
      const granted = await ensureMediaPermissions();
      if (!granted) {
        Alert.alert(
          "Permisos necesarios",
          "Activa cámara y galería para agregar prendas.",
        );
        return;
      }

      const picked =
        source === "camera" ? await pickFromCamera() : await pickFromGallery();
      if (!picked) return;

      await processPickedImage(picked.uri, picked.mimeType);
    },
    [processPickedImage],
  );

  const showSourcePicker = useCallback(() => {
    Alert.alert("Agregar prenda", "Elige cómo capturar la foto", [
      { text: "Cámara", onPress: () => void pickAndProcess("camera") },
      { text: "Galería", onPress: () => void pickAndProcess("gallery") },
      { text: "Cancelar", style: "cancel" },
    ]);
  }, [pickAndProcess]);

  const updateDraft = useCallback((patch: Partial<GarmentDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const saveDraft = useCallback(async () => {
    if (!draft || !draftId) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();
    const userId = session?.user.id;
    if (!userId) {
      setFlowError("Inicia sesión para guardar.");
      return;
    }

    try {
      setStep("saving");
      await garmentService.create(
        userId,
        {
          imageUrl: draft.imageUrl,
          tipo: draft.tipo?.trim() || undefined,
          colores: draft.colores ?? [],
          temporada: draft.temporada?.trim() || undefined,
          estilo: draft.estilo?.trim() || undefined,
        },
        { id: draftId },
      );
      reset();
    } catch (error) {
      setFlowError(
        error instanceof Error ? error.message : "No se pudo guardar la prenda",
      );
      setStep("review");
    }
  }, [draft, draftId, reset]);

  return {
    step,
    draft,
    flowError,
    isBusy: step === "uploading" || step === "saving" || isClassifying,
    isReviewOpen: step === "review" && draft !== null,
    classificationFailed,
    showSourcePicker,
    updateDraft,
    saveDraft,
    cancel: reset,
  };
}
