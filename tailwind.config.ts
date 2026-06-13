import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui"]
      },
      colors: {
        ink: "#07090f",
        panel: "rgba(12, 17, 29, 0.78)",
        line: "rgba(255, 255, 255, 0.12)",
        cyan: "#38d5ff",
        mint: "#41f0ad",
        ember: "#ffb454",
        rose: "#ff5f8f"
      },
      boxShadow: {
        glow: "0 0 42px rgba(56, 213, 255, 0.18)",
        insetline: "inset 0 1px 0 rgba(255, 255, 255, 0.12)"
      },
      backgroundImage: {
        grid:
          "linear-gradient(rgba(255,255,255,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.055) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
