import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import { useSupabaseUserId } from "@/features/auth/hooks/use-supabase-user-id";
import { queryKeys } from "@/lib/react-query/client";
import { formatRelativeTimeEs } from "@/lib/utils/relative-time";
import { supabase } from "@/lib/supabase/client";

import { garmentService } from "../services/garment-service";
import { garmentUsageService } from "../services/garment-usage-service";
import { uploadGarmentImage } from "../services/garment-storage-service";
import { useGarmentPhotoSource } from "./use-garment-photo-source";
import type { Garment } from "../types";

export type GarmentEditDraft = {
  tipo: string;
  colores: string[];
  temporada: string;
  estilo: string;
  fit: import("../types").GarmentFit;
  imageUrl?: string;
  localUri?: string;
  mimeType?: string;
  photoChanged?: boolean;
};

function toEditDraft(garment: Garment): GarmentEditDraft {
  return {
    tipo: garment.tipo ?? "",
    colores: garment.colores ?? [],
    temporada: garment.temporada ?? "",
    estilo: garment.estilo ?? "",
    fit: garment.fit ?? "normal",
    imageUrl: garment.imageUrl,
    photoChanged: false,
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

/** Detalle de prenda — lectura, edición, uso y eliminación. */
export function useGarmentDetail(garmentId: string | undefined) {
  const queryClient = useQueryClient();
  const { userId, isLoading: authLoading } = useSupabaseUserId();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [draft, setDraft] = useState<GarmentEditDraft | null>(null);

  const garmentQuery = useQuery({
    queryKey: garmentId ? queryKeys.garment(garmentId) : ["garment", "none"],
    queryFn: () => garmentService.getById(garmentId!),
    enabled: Boolean(garmentId),
  });

  const usageQuery = useQuery({
    queryKey:
      userId && garmentId
        ? queryKeys.garmentUsage(userId, garmentId)
        : ["garment-usage", "none"],
    queryFn: () => garmentUsageService.getLikedUsageStats(userId!, garmentId!),
    enabled: Boolean(userId && garmentId),
  });

  const handlePhotoPicked = useCallback(async (uri: string, mimeType: string) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            localUri: uri,
            mimeType,
            photoChanged: true,
          }
        : prev,
    );
  }, []);

  const {
    isSourceSheetOpen,
    isPicking,
    openSourceSheet,
    closeSourceSheet,
    openCustomCamera,
    pickFromGalleryFlow,
  } = useGarmentPhotoSource(handlePhotoPicked);

  const updateMutation = useMutation({
    mutationFn: async (input: GarmentEditDraft) => {
      if (!garmentId) throw new Error("Prenda no encontrada");

      const {
        data: { session },
      } = await supabase.auth.getSession();
      const currentUserId = session?.user.id;
      if (!currentUserId) throw new Error("Inicia sesión para guardar.");

      let imageUrl = input.imageUrl ?? null;

      if (input.photoChanged && input.localUri) {
        imageUrl = await uploadGarmentImage(
          currentUserId,
          garmentId,
          input.localUri,
          input.mimeType ?? "image/jpeg",
        );
      }

      await garmentService.update(garmentId, {
        imageUrl,
        tipo: input.tipo.trim() || null,
        colores: input.colores,
        temporada: input.temporada.trim() || null,
        estilo: input.estilo.trim() || null,
        fit: input.fit,
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.garment(garmentId!) }),
        userId
          ? queryClient.invalidateQueries({ queryKey: queryKeys.garments(userId) })
          : Promise.resolve(),
        userId && garmentId
          ? queryClient.invalidateQueries({
              queryKey: queryKeys.garmentUsage(userId, garmentId),
            })
          : Promise.resolve(),
      ]);
      setIsEditOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => garmentService.remove(garmentId!),
    onSuccess: async () => {
      if (userId) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.garments(userId) });
      }
    },
  });

  const lastUsedLabel = useMemo(() => {
    const stats = usageQuery.data;
    if (!stats || stats.likedOutfitCount === 0) {
      return "Sin uso en outfits guardados con like";
    }

    const when = stats.lastUsedAt
      ? formatRelativeTimeEs(stats.lastUsedAt)
      : "Fecha desconocida";

    const countLabel =
      stats.likedOutfitCount === 1
        ? "1 outfit guardado"
        : `${stats.likedOutfitCount} outfits guardados`;

    return `${when} · ${countLabel}`;
  }, [usageQuery.data]);

  const openEdit = () => {
    if (garmentQuery.data) {
      setDraft(toEditDraft(garmentQuery.data));
      setIsEditOpen(true);
    }
  };

  const closeEdit = () => {
    setIsEditOpen(false);
    if (garmentQuery.data) {
      setDraft(toEditDraft(garmentQuery.data));
    }
  };

  const updateDraft = (patch: Partial<GarmentEditDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const saveEdit = () => {
    if (draft) updateMutation.mutate(draft);
  };

  return {
    garment: garmentQuery.data ?? null,
    isLoading: authLoading || garmentQuery.isLoading || usageQuery.isLoading,
    error:
      (garmentQuery.error instanceof Error ? garmentQuery.error.message : null) ??
      (usageQuery.error instanceof Error ? usageQuery.error.message : null),
    lastUsedLabel,
    usageStats: usageQuery.data,
    isEditOpen,
    draft,
    isSaving: updateMutation.isPending || isPicking,
    isDeleting: deleteMutation.isPending,
    saveError:
      updateMutation.error instanceof Error
        ? getErrorMessage(updateMutation.error, "No se pudo guardar la prenda")
        : null,
    isSourceSheetOpen,
    openSourceSheet,
    closeSourceSheet,
    openCustomCamera,
    pickFromGalleryFlow,
    openEdit,
    closeEdit,
    updateDraft,
    saveEdit,
    deleteGarment: deleteMutation.mutateAsync,
  };
}
