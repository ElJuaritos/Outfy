import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase/client";

/** Nombre visible del usuario para saludo en home. */
export function useHomeUser() {
  const [displayName, setDisplayName] = useState("Usuario");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      const metadataName =
        typeof user?.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null;

      const emailName = user?.email?.split("@")[0];

      setDisplayName(metadataName ?? emailName ?? "Usuario");
      setIsLoading(false);
    });
  }, []);

  return { displayName, isLoading };
}

/** Fecha de hoy formateada en español. */
export function formatTodayDate(date = new Date()): string {
  const formatted = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
