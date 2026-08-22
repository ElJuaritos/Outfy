import { useCallback, useState } from "react";

import { useClasificarPrenda } from "@/features/vision/hooks/use-clasificar-prenda";
import { mapClasificacionToGarmentFields } from "@/features/vision/types";
import { generateUuid } from "@/lib/utils/id";
import { readImageAsBase64 } from "@/lib/utils/image-base64";
import { queryClient, queryKeys } from "@/lib/react-query/client";
import { supabase } from "@/lib/supabase/client";

import type { GarmentInput } from "../types";
import { garmentService } from "../services/garment-service";
import { uploadGarmentImage } from "../services/garment-storage-service";
import { useGarmentPhotoSource } from "./use-garment-photo-source";

export type GarmentDraft = GarmentInput & {
  localUri: string;
  mimeType?: string;
};

type AddGarmentStep = "idle" | "uploading" | "classifying" | "review" | "saving";

export type { AddGarmentStep };

type PickedImageRef = {
  uri: string;
  mimeType: string;
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

/** Orquesta picker → storage → IA → confirmación → Supabase. */
export function useAddGarment() {
  const [step, setStep] = useState<AddGarmentStep>("idle");
  const [draft, setDraft] = useState<GarmentDraft | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [lastPick, setLastPick] = useState<PickedImageRef | null>(null);
  const [classificationFailed, setClassificationFailed] = useState(false);
  const [classificationError, setClassificationError] = useState<string | null>(null);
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
    setLastPick(null);
    setFlowError(null);
    setClassificationFailed(false);
    setClassificationError(null);
    resetClassification();
  }, [resetClassification]);

  const dismissError = useCallback(() => {
    setFlowError(null);
  }, []);

  const classifyDraftImage = useCallback(
    async (targetDraft: GarmentDraft) => {
      const { base64, mediaType } = await readImageAsBase64(
        targetDraft.localUri,
        targetDraft.mimeType ?? "image/jpeg",
      );

      const classificationResult = await clasificarPrendaAsync({
        imagenBase64: base64,
        mediaType,
      });

      const mapped = mapClasificacionToGarmentFields(classificationResult);

      setClassificationFailed(false);
      setClassificationError(null);
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              tipo: mapped.tipo,
              colores: mapped.colores,
              temporada: mapped.temporada ?? "",
              estilo: mapped.estilo ?? "",
            }
          : prev,
      );
    },
    [clasificarPrendaAsync],
  );

  const processPickedImage = useCallback(
    async (localUri: string, mimeType?: string) => {
      setFlowError(null);
      setClassificationError(null);

      const resolvedMime = mimeType ?? "image/jpeg";
      setLastPick({ uri: localUri, mimeType: resolvedMime });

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
        const { base64, mediaType: readMime } = await readImageAsBase64(
          localUri,
          resolvedMime,
        );

        const imageUrl = await uploadGarmentImage(
          userId,
          garmentId,
          localUri,
          readMime,
        );

        const baseDraft: GarmentDraft = {
          localUri,
          mimeType: readMime,
          imageUrl,
          tipo: "",
          colores: [],
          temporada: "",
          estilo: "",
          fit: "normal",
        };

        setDraft(baseDraft);
        setStep("classifying");

        try {
          await classifyDraftImage(baseDraft);
        } catch (error) {
          setClassificationFailed(true);
          setClassificationError(
            getErrorMessage(
              error,
              "No se pudo clasificar la prenda. Completa los datos manualmente o reintenta.",
            ),
          );
        }

        setStep("review");
      } catch (error) {
        setDraft(null);
        setDraftId(null);
        setClassificationFailed(false);
        setClassificationError(null);
        setFlowError(getErrorMessage(error, "Error al procesar la imagen"));
        setStep("idle");
      }
    },
    [classifyDraftImage],
  );

  const {
    isSourceSheetOpen,
    isPicking,
    openSourceSheet,
    closeSourceSheet,
    openCustomCamera,
    pickFromGalleryFlow,
  } = useGarmentPhotoSource(processPickedImage);

  const retryProcess = useCallback(async () => {
    setFlowError(null);
    if (lastPick) {
      await processPickedImage(lastPick.uri, lastPick.mimeType);
      return;
    }
    openSourceSheet();
  }, [lastPick, processPickedImage, openSourceSheet]);

  const retryClassification = useCallback(async () => {
    if (!draft) return;

    setClassificationError(null);
    setFlowError(null);

    try {
      await classifyDraftImage(draft);
    } catch (error) {
      setClassificationFailed(true);
      setClassificationError(
        getErrorMessage(error, "No se pudo clasificar la prenda. Reintenta o completa los datos."),
      );
    }
  }, [draft, classifyDraftImage]);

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
      setFlowError(null);
      setStep("saving");
      await garmentService.create(
        userId,
        {
          imageUrl: draft.imageUrl,
          tipo: draft.tipo?.trim() || undefined,
          colores: draft.colores ?? [],
          temporada: draft.temporada?.trim() || undefined,
          estilo: draft.estilo?.trim() || undefined,
          fit: draft.fit ?? "normal",
        },
        { id: draftId },
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.garments(userId) });
      reset();
    } catch (error) {
      setFlowError(getErrorMessage(error, "No se pudo guardar la prenda"));
      setStep("review");
    }
  }, [draft, draftId, reset]);

  return {
    step,
    draft,
    flowError,
    classificationError,
    isBusy:
      step === "uploading" ||
      step === "saving" ||
      step === "classifying" ||
      isClassifying ||
      isPicking,
    isReviewOpen: step === "review" && draft !== null,
    classificationFailed,
    isSourceSheetOpen,
    openSourceSheet,
    closeSourceSheet,
    openCustomCamera,
    pickFromGalleryFlow,
    updateDraft,
    saveDraft,
    retryProcess,
    retryClassification,
    dismissError,
    cancel: reset,
  };
}
