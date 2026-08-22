import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddGarmentFlowBanner } from "@/components/closet/AddGarmentFlowBanner";
import { AddGarmentSheet } from "@/components/closet/AddGarmentSheet";
import { ClosetFilterBar } from "@/components/closet/ClosetFilterBar";
import { GarmentGrid } from "@/components/closet/GarmentGrid";
import { GarmentPhotoSourceSheet } from "@/components/closet/GarmentPhotoSourceSheet";
import { useAddGarment } from "@/features/wardrobe/hooks/use-add-garment";
import { useGarments } from "@/features/wardrobe/hooks/use-garments";
import type { Garment } from "@/features/wardrobe/types";
import { colors } from "@/lib/theme/colors";
import { useClosetStore } from "@/stores/closetStore";

/** Clóset personal — grid de prendas con alta por foto + IA. */
export default function ClosetScreen() {
  const insets = useSafeAreaInsets();
  const resetFilters = useClosetStore((s) => s.resetFilters);
  const {
    garments,
    totalCount,
    hasActiveFilters,
    colorOptions,
    isLoading,
    error,
  } = useGarments();
  const selectGarment = useClosetStore((s) => s.selectGarment);

  const {
    draft,
    flowError,
    classificationError,
    isBusy,
    isReviewOpen,
    classificationFailed,
    step,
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
    cancel,
  } = useAddGarment();

  const handleGarmentPress = (garment: Garment) => {
    selectGarment(garment);
    router.push(`/item/${garment.id}`);
  };

  const isProcessing = step === "uploading" || step === "classifying";
  const countLabel =
    hasActiveFilters && garments.length !== totalCount
      ? `${garments.length} de ${totalCount} prenda${totalCount === 1 ? "" : "s"}`
      : `${totalCount} prenda${totalCount === 1 ? "" : "s"}`;

  return (
    <View
      className="flex-1 bg-white"
      style={{ backgroundColor: colors.white, paddingTop: insets.top }}
    >
      <View className="flex-row items-center justify-between px-5 pb-3 pt-4">
        <View>
          <Text className="text-2xl font-semibold text-camel">Clóset</Text>
          <Text className="text-sm text-taupe">{countLabel}</Text>
        </View>
        <Pressable
          onPress={openSourceSheet}
          disabled={isBusy || isProcessing}
          className="h-12 w-12 items-center justify-center rounded-full border border-sand bg-white"
        >
          <Ionicons name="add" size={28} color="#B8794A" />
        </Pressable>
      </View>

      {error ? (
        <Text className="px-5 pb-2 text-sm text-red-600">{error}</Text>
      ) : null}

      {totalCount > 0 ? <ClosetFilterBar colorOptions={colorOptions} /> : null}

      <AddGarmentFlowBanner
        step={step}
        flowError={flowError}
        isReviewOpen={isReviewOpen}
        onRetry={() => void retryProcess()}
        onDismissError={dismissError}
      />

      <GarmentGrid
        garments={garments}
        totalCount={totalCount}
        hasActiveFilters={hasActiveFilters}
        isLoading={isLoading}
        onGarmentPress={handleGarmentPress}
        onAddPress={openSourceSheet}
        onClearFilters={resetFilters}
      />

      <GarmentPhotoSourceSheet
        visible={isSourceSheetOpen}
        isBusy={isBusy || isProcessing}
        onClose={closeSourceSheet}
        onTakePhoto={openCustomCamera}
        onPickGallery={() => void pickFromGalleryFlow()}
      />

      <AddGarmentSheet
        visible={isReviewOpen}
        draft={draft}
        isBusy={isBusy}
        classifyFailed={classificationFailed}
        classificationError={classificationError}
        error={flowError}
        onChange={updateDraft}
        onSave={() => void saveDraft()}
        onRetryClassification={() => void retryClassification()}
        onCancel={cancel}
      />
    </View>
  );
}
