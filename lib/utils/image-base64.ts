import {
  EncodingType,
  readAsStringAsync,
} from "expo-file-system/legacy";

/** Lee una imagen local y devuelve base64 + mime type inferido. */
export async function readImageAsBase64(
  uri: string,
  mimeType = "image/jpeg",
): Promise<{ base64: string; mediaType: string }> {
  const base64 = await readAsStringAsync(uri, {
    encoding: EncodingType.Base64,
  });

  if (!base64?.trim()) {
    throw new Error("La imagen no se pudo leer o está corrupta.");
  }

  return { base64, mediaType: mimeType };
}
