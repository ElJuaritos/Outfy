import { Image } from "expo-image";
import type { ReactNode } from "react";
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
import type { GarmentEditDraft } from "@/features/wardrobe/hooks/use-garment-detail";
import type { GarmentFit } from "@/features/wardrobe/types";

type EditGarmentSheetProps = {
  visible: boolean;
  draft: GarmentEditDraft | null;
  isBusy?: boolean;
  error?: string | null;
  onChange: (patch: Partial<GarmentEditDraft>) => void;
  onSave: () => void;
  onCancel: () => void;
  onPickPhoto: () => void;
};

/** Modal para editar metadatos y foto de una prenda existente. */
export function EditGarmentSheet({
  visible,
  draft,
  isBusy,
  error,
  onChange,
  onSave,
  onCancel,
  onPickPhoto,
}: EditGarmentSheetProps) {
  if (!draft) return null;

  const coloresText = (draft.colores ?? []).join(", ");
  const previewUri = draft.localUri ?? draft.imageUrl;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onCancel}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="max-h-[90%] rounded-t-3xl border border-sand bg-ivory px-5 pb-8 pt-4">
          <View className="mb-4 h-1 w-12 self-center rounded-full bg-sand" />

          <Text className="mb-1 text-xl font-semibold text-camel">Editar prenda</Text>
          <Text className="mb-4 text-sm text-taupe">
            Corrige la foto, tipo, color, estilo o temporada.
          </Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="mb-4 overflow-hidden rounded-2xl border border-sand bg-white">
              {previewUri ? (
                <Image
                  source={{ uri: previewUri }}
                  contentFit="cover"
                  className="h-56 w-full"
                />
              ) : (
                <View className="h-56 w-full items-center justify-center bg-cream">
                  <Text className="text-sm text-taupe">Sin foto</Text>
                </View>
              )}
            </View>

            <Pressable
              onPress={onPickPhoto}
              disabled={isBusy}
              className="mb-4 items-center rounded-xl border border-sand bg-white py-3"
            >
              <Text className="font-medium text-camel">Cambiar foto</Text>
            </Pressable>

            <Field label="Tipo">
              <TextInput
                value={draft.tipo}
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
                value={draft.temporada}
                onChangeText={(temporada) => onChange({ temporada })}
                placeholder="Ej. verano, invierno..."
                placeholderTextColor="#A08D82"
                className="rounded-xl border border-sand bg-white px-4 py-3 text-base text-camel"
              />
            </Field>

            <Field label="Estilo">
              <TextInput
                value={draft.estilo}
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
                <ActivityIndicator color="#FFFEF0" />
              ) : (
                <Text className="font-medium text-ivory">Guardar</Text>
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
