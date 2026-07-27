import { Redirect } from "expo-router";

/** Entrada de la app → Home. */
export default function IndexScreen() {
  return <Redirect href="/(tabs)/home" />;
}
