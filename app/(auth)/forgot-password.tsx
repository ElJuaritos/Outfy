import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useState } from "react";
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
  AUTH_RESET_REDIRECT_URL,
  AUTH_ROUTES,
  isValidEmailFormat,
} from "@/features/auth/constants";
import { authService } from "@/features/auth/services/auth-service";
import { mapAuthError } from "@/features/auth/utils/map-auth-error";
import { colors } from "@/lib/theme/colors";

/** Solicita enlace por correo para restablecer contraseña. */
export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError("Ingresa tu correo electrónico.");
      return;
    }

    if (!isValidEmailFormat(email)) {
      setError("El formato del correo no es válido.");
      return;
    }

    setIsBusy(true);
    try {
      await authService.resetPasswordForEmail(email, AUTH_RESET_REDIRECT_URL);
      setSuccess(
        "Si existe una cuenta con ese correo, te enviamos un enlace para restablecer la contraseña. Revisa tu bandeja y spam.",
      );
    } catch (err) {
      setError(mapAuthError(err, "forgot"));
    } finally {
      setIsBusy(false);
    }
  }, [email]);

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
          onPress={() => router.back()}
          className="mb-6 h-10 w-10 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color={colors.camel} />
        </Pressable>

        <Text className="text-3xl font-semibold text-camel">
          ¿Olvidaste tu contraseña?
        </Text>
        <Text className="mt-2 text-base leading-6 text-taupe">
          Te enviaremos un enlace a tu correo para crear una nueva contraseña.
        </Text>

        <Text className="mb-2 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Correo electrónico
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="elena@correo.com"
          placeholderTextColor={colors.lightGrey}
          className="rounded-2xl bg-cream px-4 py-4 text-base text-camel"
        />

        {error ? (
          <Text className="mt-4 text-sm text-red-600">{error}</Text>
        ) : null}
        {success ? (
          <Text className="mt-4 text-sm leading-6 text-camel">{success}</Text>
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
              Enviar enlace
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => router.replace(AUTH_ROUTES.login)}
          className="mt-6 py-2"
        >
          <Text className="text-center text-sm text-taupe">
            Volver a{" "}
            <Text className="font-semibold text-camel">iniciar sesión</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
