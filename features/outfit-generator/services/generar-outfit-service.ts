import { profileService } from "@/features/auth/services/profile-service";
import type { Garment } from "@/features/wardrobe/types";
import { supabase } from "@/lib/supabase/client";
import { getFunctionsErrorMessage } from "@/lib/supabase/functions-error";

import type { ContextoOutfit, GenerarOutfitResult } from "../types";
import { buildOutfitFeedbackSummary } from "../utils/feedback-prompt";
import { buildOutfitProfilePayload } from "../utils/profile-prompt";
import { outfitFeedbackHistoryService } from "./outfit-feedback-history-service";

const FUNCTION_NAME = "generate-outfit";

/** Invoca Edge Function — Gemini solo en backend. */
export async function generarOutfit(
  prendas: Garment[],
  contexto: ContextoOutfit,
): Promise<GenerarOutfitResult> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;

  if (!userId) {
    throw new Error("Sesión no disponible. Reinicia la app.");
  }

  const [profile, feedbackHistory] = await Promise.all([
    profileService.getByUserId(userId),
    outfitFeedbackHistoryService.listRecentByUser(userId),
  ]);

  const perfil = buildOutfitProfilePayload(profile);
  const feedback = buildOutfitFeedbackSummary(feedbackHistory);

  const { data, error } = await supabase.functions.invoke<GenerarOutfitResult>(
    FUNCTION_NAME,
    {
      body: {
        prendas: prendas.map((p) => ({
          id: p.id,
          tipo: p.tipo,
          colores: p.colores,
          temporada: p.temporada,
          estilo: p.estilo,
          fit: p.fit,
        })),
        contexto,
        perfil,
        feedback,
      },
    },
  );

  if (error) {
    throw new Error(
      await getFunctionsErrorMessage(error, "Error al generar el outfit"),
    );
  }

  if (!data?.prendaIds?.length || !data.explicacion) {
    throw new Error("La generación no devolvió un outfit válido");
  }

  return data;
}
