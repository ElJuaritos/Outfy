import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import {
  ProfileMenuList,
  ProfileMenuRow,
} from "@/components/profile/ProfileMenuRow";
import { ProfileStatsRow } from "@/components/profile/ProfileStatsRow";
import { tabContentBottomPadding } from "@/components/layout/tab-bar-metrics";
import { AUTH_ROUTES } from "@/features/auth/constants";
import { authService } from "@/features/auth/services/auth-service";
import { PROFILE_ROUTES } from "@/features/profile/constants";
import { useProfileData } from "@/features/profile/hooks/use-profile-data";
import { colors } from "@/lib/theme/colors";

/** Perfil — resumen, estadísticas, menú y cierre de sesión. */
export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { displayName, email, stats, isLoading, error, refetch } = useProfileData();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    setActionError(null);
    try {
      await authService.signOut();
      router.replace(AUTH_ROUTES.login);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "No se pudo cerrar sesión",
      );
      setIsSigningOut(false);
    }
  }, []);

  const openPlaceholder = useCallback((title: string) => {
    router.push({
      pathname: PROFILE_ROUTES.placeholder,
      params: { title },
    });
  }, []);

  return (
    <View
      className="flex-1 bg-white"
      style={{ backgroundColor: colors.white, paddingTop: insets.top }}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: tabContentBottomPadding(insets.bottom),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-semibold text-camel">Perfil</Text>

        {isLoading ? (
          <ActivityIndicator color={colors.camel} className="mt-16" />
        ) : (
          <>
            <View className="mt-8 items-center">
              <ProfileAvatar displayName={displayName} />
              <Text className="mt-4 text-xl font-semibold text-camel">
                {displayName}
              </Text>
              {email ? (
                <Text className="mt-1 text-sm text-taupe">{email}</Text>
              ) : null}
              <Pressable
                onPress={() => router.push(PROFILE_ROUTES.edit)}
                className="mt-4 rounded-full bg-cream px-5 py-2.5"
              >
                <Text className="text-sm font-medium text-camel">
                  Editar perfil
                </Text>
              </Pressable>
            </View>

            {stats ? (
              <View className="mt-8">
                <ProfileStatsRow stats={stats} />
              </View>
            ) : null}

            <View className="mt-8">
              <ProfileMenuList>
                <ProfileMenuRow
                  label="Preferencias de estilo"
                  onPress={() => router.push(PROFILE_ROUTES.edit)}
                />
                <ProfileMenuRow
                  label="Notificaciones"
                  onPress={() => openPlaceholder("Notificaciones")}
                />
                <ProfileMenuRow
                  label="Privacidad"
                  onPress={() => openPlaceholder("Privacidad")}
                />
                <ProfileMenuRow
                  label="Ayuda y soporte"
                  onPress={() => openPlaceholder("Ayuda y soporte")}
                  isLast
                />
              </ProfileMenuList>
            </View>

            {error || actionError ? (
              <Text className="mt-4 text-center text-sm text-red-600">
                {error ?? actionError}
              </Text>
            ) : null}

            <Pressable
              onPress={handleSignOut}
              disabled={isSigningOut}
              className="mt-8 items-center py-3"
            >
              {isSigningOut ? (
                <ActivityIndicator color={colors.camel} />
              ) : (
                <Text className="text-base font-medium text-camel">
                  Cerrar sesión
                </Text>
              )}
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}
