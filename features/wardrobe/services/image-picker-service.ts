import * as ImagePicker from "expo-image-picker";

export type PickedImage = {
  uri: string;
  mimeType?: string;
};

/** Solicita permiso de galería únicamente. */
export async function ensureGalleryPermission(): Promise<boolean> {
  const library = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return library.granted;
}

/** @deprecated Usar ensureGalleryPermission o camera-permission-service. */
export async function ensureMediaPermissions(): Promise<boolean> {
  const camera = await ImagePicker.requestCameraPermissionsAsync();
  const library = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return camera.granted && library.granted;
}

/** Abre cámara para capturar una prenda. */
export async function pickFromCamera(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    quality: 0.85,
    allowsEditing: true,
    aspect: [3, 4],
  });

  if (result.canceled || !result.assets[0]) return null;

  return {
    uri: result.assets[0].uri,
    mimeType: result.assets[0].mimeType ?? "image/jpeg",
  };
}

/** Abre galería para elegir foto de prenda. */
export async function pickFromGallery(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.85,
    allowsEditing: true,
    aspect: [3, 4],
  });

  if (result.canceled || !result.assets[0]) return null;

  return {
    uri: result.assets[0].uri,
    mimeType: result.assets[0].mimeType ?? "image/jpeg",
  };
}
