import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#05060c",
        panel: "#0b0d17",
        edge: "#20243a",
        violet: "#8a7dff",
        cyan: "#59f2e0",
        gold: "#ffd166"
      },
      boxShadow: { glow: "0 0 50px rgba(138,125,255,.25)" },
      animation: { float: "float 8s ease-in-out infinite" },
      keyframes: { float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } } }
    }
  },
  plugins: []
} satisfies Config;
