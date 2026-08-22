import { Redirect, type Href } from "expo-router";
import * as Linking from "expo-linking";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { AUTH_ROUTES } from "@/features/auth/constants";
import {
  hasCompletedPreferences,
  profileService,
} from "@/features/auth/services/profile-service";
import { supabase } from "@/lib/supabase/client";
import { colors } from "@/lib/theme/colors";

/** Entrada — welcome / onboarding / preferencias / home. */
export default function IndexScreen() {
  const [href, setHref] = useState<Href | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function resolveRoute() {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl?.includes("reset-password")) {
          if (!cancelled) setHref(AUTH_ROUTES.resetPassword);
          return;
        }

        const { data } = await supabase.auth.getSession();
        const userId = data.session?.user.id;

        if (!userId) {
          if (!cancelled) setHref("/welcome");
          return;
        }

        const profile = await profileService.getByUserId(userId);

        if (!profile?.genero) {
          if (!cancelled) setHref("/onboarding");
          return;
        }

        if (!hasCompletedPreferences(profile)) {
          if (!cancelled) setHref("/preferencias");
          return;
        }

        if (!cancelled) setHref("/(tabs)/home");
      } catch {
        if (!cancelled) setHref(AUTH_ROUTES.login);
      }
    }

    resolveRoute();

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        if (!cancelled) setHref(AUTH_ROUTES.resetPassword);
        return;
      }
      resolveRoute();
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!href) {
    return (
      <View
        className="flex-1 items-center justify-center bg-white"
        style={{ flex: 1, backgroundColor: colors.white }}
      >
        <ActivityIndicator color={colors.camel} />
      </View>
    );
  }

  return <Redirect href={href} />;
}
