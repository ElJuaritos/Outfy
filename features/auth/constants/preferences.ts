/** Opciones de preferencias del onboarding (Paso 2). */
export const STYLE_OPTIONS = [
  "Casual",
  "Formal",
  "Minimalista",
  "Streetwear",
  "Boho",
  "Deportivo",
] as const;

export type StyleOption = (typeof STYLE_OPTIONS)[number];

export const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL"] as const;

export type SizeOption = (typeof SIZE_OPTIONS)[number];

/** Tonos favoritos — id estable + color de swatch. */
export const TONE_OPTIONS = [
  { id: "negro", hex: "#2C2A28", label: "Negro" },
  { id: "blanco", hex: "#FFFFFF", label: "Blanco" },
  { id: "camel", hex: "#C9A278", label: "Camel" },
  { id: "nude", hex: "#F0D3BF", label: "Nude" },
  { id: "taupe", hex: "#A08D82", label: "Taupe" },
] as const;

export type ToneOptionId = (typeof TONE_OPTIONS)[number]["id"];
