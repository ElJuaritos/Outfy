/** Altura aproximada de la barra flotante (sin safe area inferior). */
export const FLOATING_TAB_BAR_HEIGHT = 64;

/** Margen inferior de la barra respecto al safe area. */
export const FLOATING_TAB_BAR_BOTTOM_GAP = 12;

/** Padding inferior sugerido para ScrollViews de tabs (barra + gap + safe area). */
export function tabContentBottomPadding(safeBottom: number): number {
  return FLOATING_TAB_BAR_HEIGHT + FLOATING_TAB_BAR_BOTTOM_GAP + safeBottom + 16;
}
