import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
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

import {
  AUTH_MIN_PASSWORD_LENGTH,
  AUTH_ROUTES,
} from "@/features/auth/constants";
import { authService } from "@/features/auth/services/auth-service";
import { mapAuthError } from "@/features/auth/utils/map-auth-error";
import { createSessionFromRecoveryUrl } from "@/features/auth/utils/parse-auth-redirect-url";
import { supabase } from "@/lib/supabase/client";
import { colors } from "@/lib/theme/colors";

/** Define nueva contraseña tras abrir el enlace de recuperación. */
export default function ResetPasswordScreen() {
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function bootstrapRecoverySession() {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl?.includes("reset-password")) {
          await createSessionFromRecoveryUrl(initialUrl);
        }

        const { data } = await supabase.auth.getSession();
        if (!cancelled) {
          setHasRecoverySession(Boolean(data.session));
        }
      } catch (err) {
        if (!cancelled) {
          setError(mapAuthError(err, "reset"));
          setHasRecoverySession(false);
        }
      } finally {
        if (!cancelled) setIsCheckingSession(false);
      }
    }

    void bootstrapRecoverySession();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (cancelled) return;
        if (event === "PASSWORD_RECOVERY" || session) {
          setHasRecoverySession(Boolean(session));
          setIsCheckingSession(false);
        }
      },
    );

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = useCallback(async () => {
    setError(null);

    if (!password || !confirmPassword) {
      setError("Completa ambos campos de contraseña.");
      return;
    }

    if (password.length < AUTH_MIN_PASSWORD_LENGTH) {
      setError(
        `La contraseña debe tener al menos ${AUTH_MIN_PASSWORD_LENGTH} caracteres.`,
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setIsBusy(true);
    try {
      await authService.updatePassword(password);
      await authService.signOut();
      router.replace(AUTH_ROUTES.login);
    } catch (err) {
      setError(mapAuthError(err, "reset"));
    } finally {
      setIsBusy(false);
    }
  }, [password, confirmPassword]);

  if (isCheckingSession) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

  if (!hasRecoverySession) {
    return (
      <View
        className="flex-1 bg-white px-6"
        style={{ paddingTop: insets.top + 24, backgroundColor: colors.white }}
      >
        <Text className="text-2xl font-semibold text-camel">Enlace inválido</Text>
        <Text className="mt-3 text-base leading-6 text-taupe">
          {error ??
            "Usa el enlace del correo de recuperación o solicita uno nuevo."}
        </Text>
        <Pressable
          onPress={() => router.replace(AUTH_ROUTES.forgotPassword)}
          className="mt-6 items-center rounded-full bg-camel py-4"
        >
          <Text className="text-base font-semibold text-white">
            Solicitar nuevo enlace
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace(AUTH_ROUTES.login)}
          className="mt-4 py-2"
        >
          <Text className="text-center text-sm text-taupe">
            Volver a iniciar sesión
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      style={{ backgroundColor: colors.white }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 24,
          flexGrow: 1,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.replace(AUTH_ROUTES.login)}
          className="mb-6 h-10 w-10 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color={colors.camel} />
        </Pressable>

        <Text className="text-3xl font-semibold text-camel">Nueva contraseña</Text>
        <Text className="mt-2 text-base text-taupe">
          Elige una contraseña segura para tu cuenta.
        </Text>

        <Text className="mb-2 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Nueva contraseña
        </Text>
        <View className="flex-row items-center rounded-2xl bg-cream px-4">
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete="new-password"
            placeholder="••••••••"
            placeholderTextColor={colors.lightGrey}
            className="flex-1 py-4 text-base text-camel"
          />
          <Pressable onPress={() => setShowPassword((v) => !v)}>
            <Text className="text-sm font-medium text-camel">
              {showPassword ? "Ocultar" : "Mostrar"}
            </Text>
          </Pressable>
        </View>

        <Text className="mb-2 mt-5 text-xs font-medium uppercase tracking-widest text-taupe">
          Confirmar contraseña
        </Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showPassword}
          autoComplete="new-password"
          placeholder="••••••••"
          placeholderTextColor={colors.lightGrey}
          className="rounded-2xl bg-cream px-4 py-4 text-base text-camel"
        />

        {error ? (
          <Text className="mt-4 text-sm text-red-600">{error}</Text>
        ) : null}

        <Pressable
          onPress={handleSubmit}
          disabled={isBusy}
          className="mt-8 items-center rounded-full bg-camel py-4"
        >
          {isBusy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text className="text-base font-semibold text-white">
              Guardar contraseña
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
