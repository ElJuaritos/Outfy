import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import {
  SizeChipSelector,
  StyleChipSelector,
} from "@/components/profile/ProfilePreferenceSelectors";
import { AUTH_ROUTES } from "@/features/auth/constants";
import type {
  SizeOption,
  StyleOption,
  ToneOptionId,
} from "@/features/auth/constants/preferences";
import { authService } from "@/features/auth/services/auth-service";
import { profileService } from "@/features/auth/services/profile-service";
import { useProfileData } from "@/features/profile/hooks/use-profile-data";
import { queryClient, queryKeys } from "@/lib/react-query/client";
import { supabase } from "@/lib/supabase/client";
import { colors } from "@/lib/theme/colors";

/** Edición de nombre, talla y estilos del perfil. */
export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { displayName, email, profile, isLoading, refetch } = useProfileData();

  const [fullName, setFullName] = useState("");
  const [estilos, setEstilos] = useState<StyleOption[]>([]);
  const [talla, setTalla] = useState<SizeOption>("M");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading) {
      setFullName(displayName);
      setEstilos((profile?.estilos as StyleOption[]) ?? []);
      setTalla(profile?.talla ?? "M");
    }
  }, [displayName, profile, isLoading]);

  const handleSave = useCallback(async () => {
    setError(null);

    if (!fullName.trim()) {
      setError("Ingresa tu nombre.");
      return;
    }

    if (estilos.length === 0) {
      setError("Elige al menos un estilo.");
      return;
    }

    setIsBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user.id;
      if (!userId) {
        router.replace(AUTH_ROUTES.login);
        return;
      }

      await authService.updateDisplayName(fullName);
      await profileService.upsertPreferences(userId, {
        estilos,
        tonosFavoritos: (profile?.tonosFavoritos ?? []) as ToneOptionId[],
        talla,
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.profileData(userId),
      });
      await refetch();
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el perfil");
    } finally {
      setIsBusy(false);
    }
  }, [fullName, estilos, talla, profile, refetch]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      style={{ backgroundColor: colors.white }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        className="flex-row items-center justify-between px-5 pb-2"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color={colors.camel} />
        </Pressable>
        <Text className="text-lg font-semibold text-camel">Editar perfil</Text>
        <Pressable onPress={handleSave} disabled={isBusy} className="px-2 py-1">
          <Text className="text-sm font-semibold text-camel">Guardar</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center py-6">
          <ProfileAvatar displayName={fullName || displayName} showEditBadge />
        </View>

        <Text className="mb-2 text-xs font-medium uppercase tracking-widest text-taupe">
          Nombre
        </Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          autoComplete="name"
          placeholder="Tu nombre"
          placeholderTextColor={colors.lightGrey}
          className="rounded-2xl bg-cream px-4 py-4 text-base text-camel"
        />

        <Text className="mb-2 mt-5 text-xs font-medium uppercase tracking-widest text-taupe">
          Correo electrónico
        </Text>
        <TextInput
          value={email ?? ""}
          editable={false}
          className="rounded-2xl bg-cream/70 px-4 py-4 text-base text-taupe"
        />
        <Text className="mt-1 text-xs text-taupe">
          El correo no se puede cambiar desde la app.
        </Text>

        <Text className="mb-3 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Talla habitual
        </Text>
        <SizeChipSelector value={talla} onChange={setTalla} />

        <Text className="mb-3 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Tu estilo
        </Text>
        <StyleChipSelector value={estilos} onChange={setEstilos} />

        {error ? (
          <Text className="mt-4 text-sm text-red-600">{error}</Text>
        ) : null}

        <Pressable
          onPress={handleSave}
          disabled={isBusy}
          className="mt-8 items-center rounded-full bg-camel py-4"
        >
          {isBusy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text className="text-base font-semibold text-white">
              Guardar cambios
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
