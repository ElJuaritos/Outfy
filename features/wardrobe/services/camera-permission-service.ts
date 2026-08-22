import { Camera } from "expo-camera";

export type CameraPermissionState = "loading" | "undetermined" | "denied" | "granted";

/** Resuelve el estado de permiso de cámara para la UI. */
export async function getCameraPermissionState(): Promise<CameraPermissionState> {
  const response = await Camera.getCameraPermissionsAsync();

  if (response.granted) return "granted";
  if (response.canAskAgain) return "undetermined";
  return "denied";
}

/** Solicita permiso de cámara y devuelve el nuevo estado. */
export async function requestCameraPermission(): Promise<CameraPermissionState> {
  const response = await Camera.requestCameraPermissionsAsync();

  if (response.granted) return "granted";
  if (response.canAskAgain) return "undetermined";
  return "denied";
}
