import { ActivityIndicator, Pressable, Text, View } from "react-native";

import type { AddGarmentStep } from "@/features/wardrobe/hooks/use-add-garment";

type AddGarmentFlowBannerProps = {
  step: AddGarmentStep;
  flowError: string | null;
  isReviewOpen: boolean;
  onRetry: () => void;
  onDismissError: () => void;
};

/** Banner de progreso o error del flujo de alta de prenda en el clóset. */
export function AddGarmentFlowBanner({
  step,
  flowError,
  isReviewOpen,
  onRetry,
  onDismissError,
}: AddGarmentFlowBannerProps) {
  if (isReviewOpen) return null;

  if (flowError) {
    return (
      <View className="mx-5 mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
        <Text className="text-sm font-medium text-red-700">No se pudo procesar la foto</Text>
        <Text className="mt-1 text-sm text-red-600">{flowError}</Text>
        <View className="mt-3 flex-row gap-2">
          <Pressable
            onPress={onRetry}
            className="flex-1 items-center rounded-lg bg-camel py-2.5"
          >
            <Text className="text-sm font-medium text-white">Reintentar</Text>
          </Pressable>
          <Pressable
            onPress={onDismissError}
            className="flex-1 items-center rounded-lg border border-sand bg-white py-2.5"
          >
            <Text className="text-sm font-medium text-taupe">Cerrar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (step !== "uploading" && step !== "classifying") {
    return null;
  }

  return (
    <View className="mx-5 mb-3 flex-row items-center gap-3 rounded-xl border border-sand bg-white px-4 py-3">
      <ActivityIndicator size="small" color="#B8794A" />
      <Text className="flex-1 text-sm text-taupe">
        {step === "uploading"
          ? "Subiendo imagen a tu clóset..."
          : "Analizando la prenda con IA..."}
      </Text>
    </View>
  );
}
