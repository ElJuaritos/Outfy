import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase/client";

/** ID del usuario autenticado (sesión anónima en MVP). */
export function useSupabaseUserId() {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user.id ?? null);
      setIsLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setIsLoading(false);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  return { userId, isLoading };
}
