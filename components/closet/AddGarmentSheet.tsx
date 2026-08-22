import type { ReactNode } from "react";
import { Image } from "expo-image";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { FitChipSelector } from "@/components/closet/FitChipSelector";
import type { GarmentDraft } from "@/features/wardrobe/hooks/use-add-garment";
import type { GarmentFit } from "@/features/wardrobe/types";

type AddGarmentSheetProps = {
  visible: boolean;
  draft: GarmentDraft | null;
  isBusy?: boolean;
  classifyFailed?: boolean;
  classificationError?: string | null;
  error?: string | null;
  onChange: (patch: Partial<GarmentDraft>) => void;
  onSave: () => void;
  onRetryClassification?: () => void;
  onCancel: () => void;
};

/** Modal de revisión/edición antes de guardar la prenda en Supabase. */
export function AddGarmentSheet({
  visible,
  draft,
  isBusy,
  classifyFailed,
  classificationError,
  error,
  onChange,
  onSave,
  onRetryClassification,
  onCancel,
}: AddGarmentSheetProps) {
  if (!draft) return null;

  const coloresText = (draft.colores ?? []).join(", ");

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onCancel}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="max-h-[90%] rounded-t-3xl border border-sand bg-ivory px-5 pb-8 pt-4">
          <View className="mb-4 h-1 w-12 self-center rounded-full bg-sand" />

          <Text className="mb-1 text-xl font-semibold text-camel">Nueva prenda</Text>
          <Text className="mb-4 text-sm text-taupe">
            {classifyFailed
              ? "No pudimos detectar todos los datos. Complétalos manualmente o reintenta la clasificación."
              : "Revisa y confirma los datos detectados."}
          </Text>

          {classifyFailed ? (
            <View className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <Text className="text-sm font-medium text-amber-800">
                Clasificación automática fallida
              </Text>
              {classificationError ? (
                <Text className="mt-1 text-sm text-amber-700">{classificationError}</Text>
              ) : null}
              {onRetryClassification ? (
                <Pressable
                  onPress={onRetryClassification}
                  disabled={isBusy}
                  className="mt-3 items-center rounded-lg border border-amber-300 bg-white py-2.5"
                >
                  <Text className="text-sm font-medium text-camel">
                    Reintentar clasificación
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="mb-4 overflow-hidden rounded-2xl border border-sand bg-white">
              <Image
                source={{ uri: draft.localUri }}
                contentFit="cover"
                className="h-56 w-full"
              />
            </View>

            <Field label="Tipo">
              <TextInput
                value={draft.tipo ?? ""}
                onChangeText={(tipo) => onChange({ tipo })}
                placeholder="Ej. camisa, pantalón..."
                placeholderTextColor="#A08D82"
                className="rounded-xl border border-sand bg-white px-4 py-3 text-base text-camel"
              />
            </Field>

            <Field label="Colores (separados por coma)">
              <TextInput
                value={coloresText}
                onChangeText={(text) =>
                  onChange({
                    colores: text
                      .split(",")
                      .map((c) => c.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Ej. blanco, azul marino"
                placeholderTextColor="#A08D82"
                className="rounded-xl border border-sand bg-white px-4 py-3 text-base text-camel"
              />
            </Field>

            <Field label="Temporada">
              <TextInput
                value={draft.temporada ?? ""}
                onChangeText={(temporada) => onChange({ temporada })}
                placeholder="Ej. verano, invierno..."
                placeholderTextColor="#A08D82"
                className="rounded-xl border border-sand bg-white px-4 py-3 text-base text-camel"
              />
            </Field>

            <Field label="Estilo">
              <TextInput
                value={draft.estilo ?? ""}
                onChangeText={(estilo) => onChange({ estilo })}
                placeholder="Ej. casual, formal..."
                placeholderTextColor="#A08D82"
                className="rounded-xl border border-sand bg-white px-4 py-3 text-base text-camel"
              />
            </Field>

            <Field label="Corte">
              <FitChipSelector
                value={(draft.fit as GarmentFit | undefined) ?? "normal"}
                onChange={(fit) => onChange({ fit })}
              />
            </Field>

            {error ? (
              <View className="mt-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <Text className="text-sm font-medium text-red-700">
                  No se pudo guardar la prenda
                </Text>
                <Text className="mt-1 text-sm text-red-600">{error}</Text>
                <Text className="mt-2 text-xs text-red-600">
                  Toca Guardar de nuevo para reintentar.
                </Text>
              </View>
            ) : null}
          </ScrollView>

          <View className="mt-4 flex-row gap-3">
            <Pressable
              onPress={onCancel}
              disabled={isBusy}
              className="flex-1 items-center rounded-xl border border-sand bg-white py-3"
            >
              <Text className="font-medium text-taupe">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={onSave}
              disabled={isBusy}
              className="flex-1 items-center rounded-xl bg-camel py-3"
            >
              {isBusy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="font-medium text-white">Guardar</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View className="mb-3">
      <Text className="mb-1.5 text-sm font-medium text-taupe">{label}</Text>
      {children}
    </View>
  );
}
