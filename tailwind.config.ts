import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        inter: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        base: {
          DEFAULT: "#121212", // fundo principal
          raise: "#1E1E1E", // cards
          card: "#242424", // subcards
          panel: "#2A2A2A", // superfícies elevadas
          line: "#2F2F2F", // bordas sutis
        },
        texto: {
          DEFAULT: "#FFFFFF",
          mute: "#A5A5A5",
          dim: "#737373",
        },
        zap: {
          DEFAULT: "#B8FF00", // verde principal
          soft: "#CCFF4D",
          deep: "#1E2E08", // balão enviado
          dark: "#8DDA00", // verde secundário
        },
        /** Azul do visto-por-último. Só nos tiques — não é cor de interface. */
        tick: "#53BDEB",
        alerta: "#F59E0B",
        perigo: "#EF4444",

        acento: { DEFAULT: "#B8FF00", soft: "#CCFF4D", deep: "#8DDA00" },
        ok: "#B8FF00",
        trava: "#F59E0B",
      },
      keyframes: {
        subir: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulsar: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        eco: {
          "0%": { transform: "scale(1)", opacity: "0.45" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        brilho: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        subir: "subir 420ms cubic-bezier(0.16,1,0.3,1) both",
        pulsar: "pulsar 2s ease-in-out infinite",
        eco: "eco 2.2s ease-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
