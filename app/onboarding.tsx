import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AUTH_ROUTES } from "@/features/auth/constants";
import {
  profileService,
  type UserGender,
} from "@/features/auth/services/profile-service";
import { supabase } from "@/lib/supabase/client";
import { colors } from "@/lib/theme/colors";

/** Placeholder visual del outfit destacado en onboarding. */
function FeaturedOutfitPlaceholder() {
  return (
    <View className="aspect-square w-full overflow-hidden rounded-3xl border border-sand bg-cream">
      <View className="flex-1 items-center justify-center px-6">
        <View className="absolute inset-0 opacity-30">
          {Array.from({ length: 12 }).map((_, index) => (
            <View
              key={index}
              className="absolute h-px w-[200%] bg-sand"
              style={{
                top: `${index * 9}%`,
                left: "-50%",
                transform: [{ rotate: "45deg" }],
              }}
            />
          ))}
        </View>
        <Text className="text-center text-xs font-medium uppercase tracking-widest text-taupe">
          Foto: outfit destacado
        </Text>
      </View>
    </View>
  );
}

type GenderToggleProps = {
  value: UserGender;
  onChange: (value: UserGender) => void;
};

/** Toggle Mujer / Hombre del onboarding. */
function GenderToggle({ value, onChange }: GenderToggleProps) {
  const options: { id: UserGender; label: string }[] = [
    { id: "mujer", label: "Mujer" },
    { id: "hombre", label: "Hombre" },
  ];

  return (
    <View className="flex-row rounded-full border border-sand bg-white p-1">
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            className={`flex-1 rounded-full py-3 ${
              selected ? "bg-camel" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-center text-sm font-semibold ${
                selected ? "text-white" : "text-taupe"
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Onboarding post-registro — elige género y entra a la app.
 * Si no hay sesión, redirige a login.
 */
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [genero, setGenero] = useState<UserGender>("mujer");
  const [isBusy, setIsBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!cancelled && !data.session) {
        router.replace(AUTH_ROUTES.login);
        return;
      }
      if (!cancelled) setChecking(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const finishOnboarding = useCallback(async () => {
    setIsBusy(true);
    setError(null);

    try {
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user.id;

      if (!userId) {
        router.replace(AUTH_ROUTES.login);
        return;
      }

      await profileService.upsertGender(userId, genero);
      router.replace("/preferencias");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al continuar");
    } finally {
      setIsBusy(false);
    }
  }, [genero]);

  if (checking) {
    return (
      <View
        className="flex-1 items-center justify-center bg-white"
        style={{ backgroundColor: colors.white }}
      >
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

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
        <Text className="mt-2 text-center text-sm text-taupe">Paso 1 de 3</Text>

        <Text className="mt-2 text-center text-2xl font-semibold tracking-[0.2em] text-camel">
          OUTFY
        </Text>

        <View className="mt-6">
          <FeaturedOutfitPlaceholder />
        </View>

        <Text className="mt-8 text-center text-3xl font-semibold leading-tight text-camel">
          Viste con intención,{"\n"}cada día.
        </Text>
        <Text className="mt-3 text-center text-base leading-6 text-taupe">
          Outfy combina tu clóset con IA para armar el outfit perfecto en
          segundos.
        </Text>

        <Text className="mb-3 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Personaliza tu experiencia
        </Text>
        <GenderToggle value={genero} onChange={setGenero} />

        {error ? (
          <Text className="mt-4 text-center text-sm text-red-600">{error}</Text>
        ) : null}

        <Pressable
          onPress={finishOnboarding}
          disabled={isBusy}
          className="mt-8 items-center rounded-full bg-camel py-4"
        >
          {isBusy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text className="text-base font-semibold text-white">Comenzar</Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
