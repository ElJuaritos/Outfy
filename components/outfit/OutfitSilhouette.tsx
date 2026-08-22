import { View } from "react-native";

import type { Garment } from "@/features/wardrobe/types";
import {
  BOTTOM_KEYWORDS,
  SHOE_KEYWORDS,
  TOP_KEYWORDS,
} from "@/features/wardrobe/utils/garment-categories";
import { colors } from "@/lib/theme/colors";

/** Mapeo de nombres de color de prenda → hex de la paleta Outfy. */
const COLOR_NAME_MAP: Record<string, string> = {
  blanco: colors.white,
  ivory: colors.ivory,
  crema: colors.cream,
  cream: colors.cream,
  beige: colors.sand,
  arena: colors.sand,
  nude: colors.nude,
  camel: colors.camel,
  camello: colors.camel,
  marron: colors.camel,
  marrón: colors.camel,
  cafe: colors.camel,
  café: colors.camel,
  tan: colors.tan,
  gris: colors.lightGrey,
  grey: colors.lightGrey,
  gray: colors.lightGrey,
  taupe: colors.taupe,
  negro: "#3D3835",
  black: "#3D3835",
  azul: "#6B8FA3",
  blue: "#6B8FA3",
  verde: "#7A9B76",
  green: "#7A9B76",
  rojo: "#B85C4A",
  red: "#B85C4A",
  rosa: colors.nude,
  pink: colors.nude,
};

type SilhouetteSlots = {
  head: string;
  torso: string;
  legs: string;
  feet: string;
};

function resolveColor(garment?: Garment): string {
  if (!garment) return colors.sand;

  const raw = garment.colores[0]?.toLowerCase().trim() ?? "";
  if (COLOR_NAME_MAP[raw]) return COLOR_NAME_MAP[raw];
  if (raw.startsWith("#")) return raw;

  return colors.tan;
}

function matchesTipo(garment: Garment, keywords: string[]): boolean {
  const tipo = garment.tipo?.toLowerCase() ?? "";
  return keywords.some((keyword) => tipo.includes(keyword));
}

function assignGarments(garments: Garment[]): SilhouetteSlots {
  const tops = garments.filter((g) => matchesTipo(g, TOP_KEYWORDS));
  const bottoms = garments.filter((g) => matchesTipo(g, BOTTOM_KEYWORDS));
  const shoes = garments.filter((g) => matchesTipo(g, SHOE_KEYWORDS));

  const used = new Set<string>();
  const pick = (list: Garment[]) => list.find((g) => !used.has(g.id));

  const torsoGarment = pick(tops) ?? garments[0];
  if (torsoGarment) used.add(torsoGarment.id);

  const legsGarment = pick(bottoms) ?? garments.find((g) => !used.has(g.id));
  if (legsGarment) used.add(legsGarment.id);

  const feetGarment = pick(shoes) ?? garments.find((g) => !used.has(g.id));

  return {
    head: colors.nude,
    torso: resolveColor(torsoGarment),
    legs: resolveColor(legsGarment),
    feet: resolveColor(feetGarment),
  };
}

type OutfitSilhouetteProps = {
  garments: Garment[];
  variant?: "default" | "compact";
};

/** Silueta abstracta del outfit con bloques de color por prenda. */
export function OutfitSilhouette({
  garments,
  variant = "default",
}: OutfitSilhouetteProps) {
  const slots = assignGarments(garments);
  const compact = variant === "compact";

  return (
    <View
      className={`items-center ${
        compact ? "px-2 py-3" : "rounded-3xl border border-sand bg-cream px-6 py-8"
      }`}
    >
      <View
        className={`rounded-full ${compact ? "mb-1 h-6 w-6" : "mb-3 h-14 w-14"}`}
        style={{ backgroundColor: slots.head }}
      />
      <View
        className={`rounded-xl ${compact ? "mb-1 h-12 w-10" : "mb-2 h-28 w-24 rounded-2xl"}`}
        style={{ backgroundColor: slots.torso }}
      />
      <View
        className={`rounded-lg ${compact ? "mb-1 h-14 w-8" : "mb-2 h-32 w-20 rounded-xl"}`}
        style={{ backgroundColor: slots.legs }}
      />
      <View className="flex-row gap-1">
        <View
          className={`rounded-sm ${compact ? "h-2 w-4" : "h-5 w-10 rounded-md"}`}
          style={{ backgroundColor: slots.feet }}
        />
        <View
          className={`rounded-sm ${compact ? "h-2 w-4" : "h-5 w-10 rounded-md"}`}
          style={{ backgroundColor: slots.feet }}
        />
      </View>
    </View>
  );
}
