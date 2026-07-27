import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddGarmentSheet } from "@/components/closet/AddGarmentSheet";
import { GarmentGrid } from "@/components/closet/GarmentGrid";
import { useAddGarment } from "@/features/wardrobe/hooks/use-add-garment";
import { useGarments } from "@/features/wardrobe/hooks/use-garments";
import type { Garment } from "@/features/wardrobe/types";
import { useClosetStore } from "@/stores/closetStore";

/** Clóset personal — grid de prendas con alta por foto + IA. */
export default function ClosetScreen() {
  const insets = useSafeAreaInsets();
  const { garments, isLoading, error } = useGarments();
  const selectGarment = useClosetStore((s) => s.selectGarment);

  const {
    draft,
    flowError,
    isBusy,
    isReviewOpen,
    classificationFailed,
    step,
    showSourcePicker,
    updateDraft,
    saveDraft,
    cancel,
  } = useAddGarment();

  const handleGarmentPress = (garment: Garment) => {
    selectGarment(garment);
    router.push(`/item/${garment.id}`);
  };

  const isProcessing = step === "uploading" || step === "classifying";

  return (
    <View className="flex-1 bg-ivory" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-4">
        <View>
          <Text className="text-2xl font-semibold text-camel">Clóset</Text>
          <Text className="text-sm text-taupe">
            {garments.length} prenda{garments.length === 1 ? "" : "s"}
          </Text>
        </View>
        <Pressable
          onPress={showSourcePicker}
          disabled={isBusy || isProcessing}
          className="h-12 w-12 items-center justify-center rounded-full border border-sand bg-white"
        >
          <Ionicons name="add" size={28} color="#B8794A" />
        </Pressable>
      </View>

      {error ? (
        <Text className="px-5 pb-2 text-sm text-red-600">{error}</Text>
      ) : null}

      {isProcessing ? (
        <View className="mx-5 mb-3 rounded-xl border border-sand bg-white px-4 py-3">
          <Text className="text-sm text-taupe">
            {step === "uploading"
              ? "Subiendo imagen..."
              : "Analizando prenda con IA..."}
          </Text>
        </View>
      ) : null}

      <GarmentGrid
        garments={garments}
        isLoading={isLoading}
        onGarmentPress={handleGarmentPress}
      />

      <AddGarmentSheet
        visible={isReviewOpen}
        draft={draft}
        isBusy={isBusy}
        classifyFailed={classificationFailed}
        error={flowError}
        onChange={updateDraft}
        onSave={() => void saveDraft()}
        onCancel={cancel}
      />
    </View>
  );
}
