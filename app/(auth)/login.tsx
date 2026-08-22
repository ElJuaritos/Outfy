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

import { AUTH_ROUTES } from "@/features/auth/constants";
import { authService } from "@/features/auth/services/auth-service";
import { profileService } from "@/features/auth/services/profile-service";
import { mapAuthError } from "@/features/auth/utils/map-auth-error";
import { colors } from "@/lib/theme/colors";

/** Pantalla de inicio de sesión con email/contraseña. */
export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = useCallback(async () => {
    setError(null);

    if (!email.trim() || !password) {
      setError("Completa correo y contraseña.");
      return;
    }

    setIsBusy(true);
    try {
      const { user } = await authService.signIn({ email, password });
      if (!user) throw new Error("No se pudo iniciar sesión");

      const profile = await profileService.getByUserId(user.id);
      if (!profile?.genero) {
        router.replace("/onboarding");
        return;
      }
      if (!profile.talla) {
        router.replace("/preferencias");
        return;
      }
      router.replace("/(tabs)/home");
    } catch (err) {
      setError(mapAuthError(err, "login"));
    } finally {
      setIsBusy(false);
    }
  }, [email, password]);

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
          Bienvenida de nuevo
        </Text>
        <Text className="mt-2 text-base text-taupe">
          Inicia sesión para continuar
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

        <Text className="mb-2 mt-5 text-xs font-medium uppercase tracking-widest text-taupe">
          Contraseña
        </Text>
        <View className="flex-row items-center rounded-2xl bg-cream px-4">
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete="password"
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

        <Pressable
          onPress={() => router.push(AUTH_ROUTES.forgotPassword)}
          className="mt-3 self-end py-1"
        >
          <Text className="text-sm font-medium text-camel">
            ¿Olvidaste tu contraseña?
          </Text>
        </Pressable>

        {error ? (
          <Text className="mt-4 text-sm text-red-600">{error}</Text>
        ) : null}

        <Pressable
          onPress={handleLogin}
          disabled={isBusy}
          className="mt-8 items-center rounded-full bg-camel py-4"
        >
          {isBusy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text className="text-base font-semibold text-white">
              Iniciar sesión
            </Text>
          )}
        </Pressable>

        <View className="mt-auto pt-10">
          <Pressable onPress={() => router.push(AUTH_ROUTES.register)}>
            <Text className="text-center text-sm text-taupe">
              ¿No tienes cuenta?{" "}
              <Text className="font-semibold text-camel">Crear cuenta</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
