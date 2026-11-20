import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: "#090909",
          deep: "#050505",
          light: "#121212",
        },
        charcoal: {
          DEFAULT: "#121212",
          surface: "#181818",
          card: "#1e1e1e",
        },
        bronze: {
          DEFAULT: "#292117",
          dark: "#1c160f",
          light: "#3d3224",
          border: "#4a3c2b",
        },
        gold: {
          antique: "#C6A15B",
          champagne: "#E0C58B",
          warm: "#F3EEE3",
          fracture: "rgba(224, 197, 139, 0.13)",
          glow: "rgba(198, 161, 91, 0.25)",
        },
        sonora: {
          muted: "#92908A",
          border: "rgba(255, 255, 255, 0.08)",
          glass: "rgba(18, 18, 18, 0.75)",
        },
      },
      fontFamily: {
        nighty: ["'Nighty'", "'Shrikhand'", "'Calistoga'", "'Abril Fatface'", "serif"],
        pepita: ["'Style Script'", "'Pepita Script'", "cursive"],
        reporter: ["'Newsreader'", "'Reporter'", "'Reporter No. 2'", "'Playfair Display'", "serif"],
        editorial: ["'Newsreader'", "'Syne'", "'Cinzel'", "serif"],
        display: ["'Nighty'", "'Syne'", "'Newsreader'", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "'Inter'", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 20px -3px rgba(198, 161, 91, 0.2)",
        "gold-lg": "0 0 35px -5px rgba(224, 197, 139, 0.25)",
        surface: "0 10px 30px -10px rgba(0, 0, 0, 0.8)",
      },
      animation: {
        "shimmer-gold": "shimmerGold 3s ease-in-out infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        shimmerGold: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.9" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

