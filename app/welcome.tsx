import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AUTH_ROUTES } from "@/features/auth/constants";
import { colors } from "@/lib/theme/colors";

/** Bienvenida — punto de entrada antes de crear cuenta o iniciar sesión. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-white"
      style={{
        backgroundColor: colors.white,
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pb-6"
        showsVerticalScrollIndicator={false}
      >
        <Text className="mt-2 text-center text-2xl font-semibold tracking-[0.2em] text-camel">
          OUTFY
        </Text>

        <View className="mt-6 aspect-square w-full overflow-hidden rounded-3xl border border-sand bg-cream">
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-center text-xs font-medium uppercase tracking-widest text-taupe">
              Foto: outfit destacado
            </Text>
          </View>
        </View>

        <Text className="mt-8 text-center text-3xl font-semibold leading-tight text-camel">
          Viste con intención,{"\n"}cada día.
        </Text>
        <Text className="mt-3 text-center text-base leading-6 text-taupe">
          Outfy combina tu clóset con IA para armar el outfit perfecto en
          segundos.
        </Text>

        <Pressable
          onPress={() => router.push(AUTH_ROUTES.register)}
          className="mt-10 items-center rounded-full bg-camel py-4"
        >
          <Text className="text-base font-semibold text-white">Comenzar</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push(AUTH_ROUTES.login)}
          className="mt-5 py-2"
        >
          <Text className="text-center text-sm text-camel">
            Ya tengo cuenta · Iniciar sesión
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
