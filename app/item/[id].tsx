import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, type ReactNode } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EditGarmentSheet } from "@/components/closet/EditGarmentSheet";
import { GarmentPhotoSourceSheet } from "@/components/closet/GarmentPhotoSourceSheet";
import { useGarmentDetail } from "@/features/wardrobe/hooks/use-garment-detail";
import {
  CLOSET_CATEGORY_LABELS,
  categorizeGarment,
} from "@/features/wardrobe/utils/garment-categories";
import { colors } from "@/lib/theme/colors";

function resolveColorHex(colorName?: string): string {
  const map: Record<string, string> = {
    blanco: colors.white,
    negro: "#3D3835",
    camel: colors.camel,
    beige: colors.sand,
    azul: "#6B8FA3",
    rojo: "#B85C4A",
    verde: "#7A9B76",
  };

  const key = colorName?.toLowerCase().trim() ?? "";
  return map[key] ?? colors.tan;
}

/** Detalle de prenda — foto, metadatos, uso, editar y eliminar. */
export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const {
    garment,
    isLoading,
    error,
    lastUsedLabel,
    isEditOpen,
    draft,
    isSaving,
    isDeleting,
    saveError,
    openEdit,
    closeEdit,
    updateDraft,
    saveEdit,
    deleteGarment,
    isSourceSheetOpen,
    openSourceSheet,
    closeSourceSheet,
    openCustomCamera,
    pickFromGalleryFlow,
  } = useGarmentDetail(id);

  const handleDelete = useCallback(() => {
    Alert.alert(
      "Eliminar prenda",
      "Esta acción no se puede deshacer. ¿Eliminar del clóset?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteGarment();
              router.back();
            } catch (err) {
              Alert.alert(
                "Error",
                err instanceof Error ? err.message : "No se pudo eliminar",
              );
            }
          },
        },
      ],
    );
  }, [deleteGarment]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

  if (!garment || error) {
    return (
      <View
        className="flex-1 items-center justify-center bg-white px-6"
        style={{ paddingTop: insets.top }}
      >
        <Text className="text-center text-base text-taupe">
          {error ?? "Prenda no encontrada"}
        </Text>
        <Pressable onPress={() => router.back()} className="mt-4 px-4 py-2">
          <Text className="font-medium text-camel">Volver</Text>
        </Pressable>
      </View>
    );
  }

  const category = CLOSET_CATEGORY_LABELS[categorizeGarment(garment)];
  const primaryColor = garment.colores[0] ?? "Sin color";
  const subtitle = [category, garment.tipo].filter(Boolean).join(" · ");

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full border border-sand bg-white"
        >
          <Ionicons name="arrow-back" size={22} color={colors.camel} />
        </Pressable>
        <Text className="text-lg font-semibold text-camel">Detalle</Text>
        <View className="h-10 w-10" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <View className="overflow-hidden rounded-3xl border border-sand bg-white">
          {garment.imageUrl ? (
            <Image
              source={{ uri: garment.imageUrl }}
              contentFit="cover"
              style={{ width: "100%", aspectRatio: 1 }}
            />
          ) : (
            <View className="aspect-square w-full items-center justify-center bg-cream">
              <Text className="text-sm text-taupe">Sin foto</Text>
            </View>
          )}
        </View>

        <Text className="mt-5 text-2xl font-semibold capitalize text-camel">
          {garment.tipo ?? "Prenda"}
        </Text>
        <Text className="mt-1 text-sm capitalize text-taupe">{subtitle}</Text>

        <View className="mt-6 overflow-hidden rounded-2xl border border-sand bg-white">
          <DetailRow label="Color">
            <View className="flex-row items-center gap-2">
              <View
                className="h-4 w-4 rounded-full border border-sand"
                style={{ backgroundColor: resolveColorHex(primaryColor) }}
              />
              <Text className="text-sm capitalize text-camel">{primaryColor}</Text>
            </View>
          </DetailRow>
          <DetailRow label="Tipo">
            <Text className="text-sm capitalize text-camel">
              {garment.tipo ?? "—"}
            </Text>
          </DetailRow>
          <DetailRow label="Temporada">
            <Text className="text-sm capitalize text-camel">
              {garment.temporada ?? "—"}
            </Text>
          </DetailRow>
          <DetailRow label="Estilo">
            <Text className="text-sm capitalize text-camel">
              {garment.estilo ?? "—"}
            </Text>
          </DetailRow>
          <DetailRow label="Corte">
            <Text className="text-sm capitalize text-camel">
              {garment.fit ?? "—"}
            </Text>
          </DetailRow>
          <DetailRow label="Última vez usada" isLast>
            <Text className="max-w-[62%] text-right text-sm text-camel">
              {lastUsedLabel}
            </Text>
          </DetailRow>
        </View>

        <View className="mt-6 flex-row gap-3">
          <Pressable
            onPress={openEdit}
            disabled={isDeleting}
            className="flex-1 items-center rounded-full border border-sand bg-white py-4"
          >
            <Text className="font-semibold text-camel">Editar</Text>
          </Pressable>
          <Pressable
            onPress={handleDelete}
            disabled={isDeleting}
            className="flex-1 items-center rounded-full border border-sand bg-white py-4"
          >
            {isDeleting ? (
              <ActivityIndicator color={colors.camel} />
            ) : (
              <Text className="font-semibold text-red-600">Eliminar</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      <EditGarmentSheet
        visible={isEditOpen}
        draft={draft}
        isBusy={isSaving}
        error={saveError}
        onChange={updateDraft}
        onSave={saveEdit}
        onCancel={closeEdit}
        onPickPhoto={openSourceSheet}
      />

      <GarmentPhotoSourceSheet
        visible={isSourceSheetOpen}
        isBusy={isSaving}
        onClose={closeSourceSheet}
        onTakePhoto={openCustomCamera}
        onPickGallery={() => void pickFromGalleryFlow()}
      />
    </View>
  );
}

function DetailRow({
  label,
  children,
  isLast,
}: {
  label: string;
  children: ReactNode;
  isLast?: boolean;
}) {
  return (
    <View
      className={`flex-row items-center justify-between px-4 py-4 ${
        isLast ? "" : "border-b border-sand"
      }`}
    >
      <Text className="text-sm text-taupe">{label}</Text>
      {children}
    </View>
  );
}
