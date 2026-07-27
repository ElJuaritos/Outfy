import { Text, View, type ViewProps } from "react-native";

type ScreenShellProps = ViewProps & {
  /** Título visible de la pantalla placeholder. */
  title: string;
};

/** Contenedor base ivory para pantallas vacías del MVP. */
export function ScreenShell({ title, className, ...props }: ScreenShellProps) {
  return (
    <View className={`flex-1 bg-ivory px-6 pt-16 ${className ?? ""}`} {...props}>
      <Text className="text-2xl font-semibold text-camel">{title}</Text>
    </View>
  );
}
