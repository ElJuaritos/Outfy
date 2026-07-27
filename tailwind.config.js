/** Configuración de Tailwind 3.3 con la paleta de marca Outfy. */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./features/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        white: "#FFFFFF",
        ivory: "#FFFEF0",
        cream: "#F5E6C8",
        sand: "#EDE0D3",
        nude: "#F0D3BF",
        tan: "#C9A278",
        lightGrey: "#B8B4B0",
        taupe: "#A08D82",
        camel: "#B8794A",
      },
    },
  },
  plugins: [],
};
