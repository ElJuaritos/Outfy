import * as Location from "expo-location";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

/** Solicita permiso y obtiene coordenadas actuales del dispositivo. */
export async function getCurrentCoordinates(): Promise<Coordinates> {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== Location.PermissionStatus.GRANTED) {
    throw new Error("Permiso de ubicación denegado");
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

/** Resuelve nombre legible de la ubicación (ciudad/región). */
export async function resolveLocationName(
  latitude: number,
  longitude: number,
): Promise<string> {
  const places = await Location.reverseGeocodeAsync({ latitude, longitude });
  const place = places[0];

  if (!place) return "Tu ubicación";

  return (
    place.city ??
    place.subregion ??
    place.region ??
    place.district ??
    "Tu ubicación"
  );
}
