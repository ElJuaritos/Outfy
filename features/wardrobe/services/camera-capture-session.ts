import type { PickedImage } from "./image-picker-service";

type CaptureHandler = (image: PickedImage) => void;

let activeHandler: CaptureHandler | null = null;

/** Inicia sesión de captura — el callback recibe la foto confirmada. */
export function startCameraSession(onResult: CaptureHandler): void {
  activeHandler = onResult;
}

/** Entrega la foto capturada y limpia la sesión. */
export function completeCameraCapture(image: PickedImage): void {
  const handler = activeHandler;
  activeHandler = null;
  handler?.(image);
}

/** Cancela la sesión sin entregar foto. */
export function cancelCameraSession(): void {
  activeHandler = null;
}

/** Indica si hay una sesión activa (guard defensivo en la ruta). */
export function hasActiveCameraSession(): boolean {
  return activeHandler !== null;
}
