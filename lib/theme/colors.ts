/** Paleta de colores de Outfy — tonos neutros cálidos para la UI del clóset. */
export const colors = {
  white: "#FFFFFF",
  ivory: "#FFFEF0",
  cream: "#F5E6C8",
  sand: "#EDE0D3",
  nude: "#F0D3BF",
  tan: "#C9A278",
  lightGrey: "#B8B4B0",
  taupe: "#A08D82",
  camel: "#B8794A",
} as const;

export type OutfyColor = keyof typeof colors;
