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

import { AUTH_MIN_PASSWORD_LENGTH, AUTH_ROUTES } from "@/features/auth/constants";
import { authService } from "@/features/auth/services/auth-service";
import { mapAuthError } from "@/features/auth/utils/map-auth-error";
import { colors } from "@/lib/theme/colors";

/** Pantalla de registro — crea la primera cuenta real en Supabase. */
export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleRegister = useCallback(async () => {
    setError(null);
    setInfo(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError("Completa nombre, correo y contraseña.");
      return;
    }

    if (password.length < AUTH_MIN_PASSWORD_LENGTH) {
      setError(`La contraseña debe tener al menos ${AUTH_MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }

    setIsBusy(true);
    try {
      const { session, user } = await authService.signUp({
        email,
        password,
        fullName,
      });

      if (!user) throw new Error("No se pudo crear la cuenta");

      if (!session) {
        setInfo(
          "Cuenta creada. Revisa tu correo para confirmar e inicia sesión.",
        );
        return;
      }

      router.replace("/onboarding");
    } catch (err) {
      setError(mapAuthError(err, "register"));
    } finally {
      setIsBusy(false);
    }
  }, [fullName, email, password]);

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

        <Text className="text-3xl font-semibold text-camel">Crea tu cuenta</Text>
        <Text className="mt-2 text-base text-taupe">
          Empecemos a organizar tu clóset
        </Text>

        <Text className="mb-2 mt-8 text-xs font-medium uppercase tracking-widest text-taupe">
          Nombre
        </Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          autoComplete="name"
          placeholder="Elena Ramírez"
          placeholderTextColor={colors.lightGrey}
          className="rounded-2xl bg-cream px-4 py-4 text-base text-camel"
        />

        <Text className="mb-2 mt-5 text-xs font-medium uppercase tracking-widest text-taupe">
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

        <Text className="mb-2 mt-5 text-xs font-medium uppercase tracking-widest text-taupe">
          Contraseña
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

        <Text className="mt-4 text-xs leading-5 text-taupe">
          Al crear tu cuenta aceptas los Términos y la Política de privacidad de
          Outfy.
        </Text>

        {error ? (
          <Text className="mt-4 text-sm text-red-600">{error}</Text>
        ) : null}
        {info ? (
          <Text className="mt-4 text-sm text-camel">{info}</Text>
        ) : null}

        <Pressable
          onPress={handleRegister}
          disabled={isBusy}
          className="mt-6 items-center rounded-full bg-camel py-4"
        >
          {isBusy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text className="text-base font-semibold text-white">
              Crear cuenta
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => router.push(AUTH_ROUTES.login)}
          className="mt-6 py-2"
        >
          <Text className="text-center text-sm text-taupe">
            ¿Ya tienes cuenta?{" "}
            <Text className="font-semibold text-camel">Iniciar sesión</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
