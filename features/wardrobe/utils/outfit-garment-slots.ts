import type { Garment } from "../types";
import {
  BOTTOM_KEYWORDS,
  SHOE_KEYWORDS,
  TOP_KEYWORDS,
} from "./garment-categories";

export type OutfitGarmentSlots = {
  top?: Garment;
  bottom?: Garment;
  shoes?: Garment;
  extras: Garment[];
};

function matchesTipo(garment: Garment, keywords: string[]): boolean {
  const tipo = garment.tipo?.toLowerCase() ?? "";
  return keywords.some((keyword) => tipo.includes(keyword));
}

/** Asigna prendas del outfit a slots visual (top / bottom / calzado / extras). */
export function assignOutfitGarmentSlots(garments: Garment[]): OutfitGarmentSlots {
  const tops = garments.filter((g) => matchesTipo(g, TOP_KEYWORDS));
  const bottoms = garments.filter((g) => matchesTipo(g, BOTTOM_KEYWORDS));
  const shoes = garments.filter((g) => matchesTipo(g, SHOE_KEYWORDS));

  const used = new Set<string>();
  const pick = (list: Garment[]) => list.find((g) => !used.has(g.id));

  const top = pick(tops) ?? garments[0];
  if (top) used.add(top.id);

  const bottom = pick(bottoms) ?? garments.find((g) => !used.has(g.id));
  if (bottom) used.add(bottom.id);

  const shoe = pick(shoes) ?? garments.find((g) => !used.has(g.id));
  if (shoe) used.add(shoe.id);

  const extras = garments.filter((g) => !used.has(g.id));

  return { top, bottom, shoes: shoe, extras };
}
