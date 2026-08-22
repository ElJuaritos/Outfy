import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Modal, Pressable, Text, View } from "react-native";

type GarmentPhotoSourceSheetProps = {
  visible: boolean;
  isBusy?: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onPickGallery: () => void;
};

/** Sheet para elegir cámara custom o galería al agregar/editar prenda. */
export function GarmentPhotoSourceSheet({
  visible,
  isBusy,
  onClose,
  onTakePhoto,
  onPickGallery,
}: GarmentPhotoSourceSheetProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable className="flex-1 justify-end bg-black/40" onPress={onClose}>
        <Pressable
          className="rounded-t-3xl border border-sand bg-ivory px-5 pb-8 pt-4"
          onPress={(event) => event.stopPropagation()}
        >
          <View className="mb-4 h-1 w-12 self-center rounded-full bg-sand" />

          <Text className="mb-1 text-xl font-semibold text-camel">Agregar foto</Text>
          <Text className="mb-5 text-sm text-taupe">
            Toma una foto nueva o elige una de tu galería.
          </Text>

          <Pressable
            onPress={onTakePhoto}
            disabled={isBusy}
            className="mb-3 flex-row items-center rounded-2xl border border-sand bg-white px-4 py-4"
          >
            <View className="mr-4 h-11 w-11 items-center justify-center rounded-full bg-cream">
              <Ionicons name="camera" size={22} color="#B8794A" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-camel">Tomar foto</Text>
              <Text className="mt-0.5 text-sm text-taupe">Cámara dentro de la app</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={onPickGallery}
            disabled={isBusy}
            className="flex-row items-center rounded-2xl border border-sand bg-white px-4 py-4"
          >
            <View className="mr-4 h-11 w-11 items-center justify-center rounded-full bg-cream">
              <Ionicons name="images" size={22} color="#B8794A" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-camel">Elegir de galería</Text>
              <Text className="mt-0.5 text-sm text-taupe">Selecciona una foto existente</Text>
            </View>
          </Pressable>

          {isBusy ? (
            <ActivityIndicator color="#B8794A" className="mt-4" />
          ) : null}

          <Pressable onPress={onClose} disabled={isBusy} className="mt-5 items-center py-2">
            <Text className="font-medium text-taupe">Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
