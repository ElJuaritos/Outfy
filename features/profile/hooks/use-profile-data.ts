import { useQuery } from "@tanstack/react-query";

import { useSupabaseUserId } from "@/features/auth/hooks/use-supabase-user-id";
import { profileService } from "@/features/auth/services/profile-service";
import { authService } from "@/features/auth/services/auth-service";
import { queryKeys } from "@/lib/react-query/client";

import { profileStatsService } from "../services/profile-stats-service";

/** Datos agregados para la pantalla de perfil. */
export function useProfileData() {
  const { userId, isLoading: authLoading } = useSupabaseUserId();

  const query = useQuery({
    queryKey: userId ? queryKeys.profileData(userId) : ["profile-data", "none"],
    queryFn: async () => {
      const [user, profile, stats] = await Promise.all([
        authService.getCurrentUser(),
        profileService.getByUserId(userId!),
        profileStatsService.getByUserId(userId!),
      ]);

      const metadataName =
        typeof user?.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null;
      const emailName = user?.email?.split("@")[0] ?? "Usuario";

      return {
        displayName: metadataName ?? emailName,
        email: user?.email ?? null,
        profile,
        stats,
      };
    },
    enabled: Boolean(userId),
  });

  return {
    displayName: query.data?.displayName ?? "Usuario",
    email: query.data?.email ?? null,
    profile: query.data?.profile ?? null,
    stats: query.data?.stats ?? null,
    isLoading: authLoading || query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
}
