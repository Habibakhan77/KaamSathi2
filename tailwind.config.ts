import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EEF8F2",
          100: "#D6EFE0",
          200: "#AEE0C2",
          300: "#76C99B",
          400: "#3DAB72",
          500: "#168B48",
          600: "#0A5C2E", // Primary Logo Green
          700: "#064A25", // Darker depth
          800: "#04351B",
          900: "#022211",
        },
        nearblack: "#151515",
        // Homepage redesign palette (homepage, navbar, top bar and footer)
        ks: {
          primary: "#064E32",
          secondary: "#087A45",
          accent: "#F5B323",
          accentHover: "#E3A114",
          bg: "#F7FAF8",
          ink: "#17231D",
          muted: "#4B5D54",
          mint: "#E8F3EC",
          line: "#DDE8E1",
          // Dark-mode counterparts
          night: "#0B1410",
          nightCard: "#111F18",
          nightLine: "#24382E",
          glow: "#3DD68C",
          nightText: "#F2F7F4",
          nightMuted: "#B8C9C0",
        },
        accent: {
          amber: "#F5A524",
          amberHover: "#E0931B",
        },
        // Semantic token variables mapped to CSS variables
        surface: {
          DEFAULT: "var(--surface)",
          elevated: "var(--surface-elevated)",
          subtle: "var(--surface-subtle)",
        },
        themeText: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          onPrimary: "var(--text-on-primary)",
        },
        themeBorder: {
          DEFAULT: "var(--border-subtle)",
          strong: "var(--border-strong)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        heading: ["var(--font-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        urdu: ["var(--font-urdu)", "Noto Nastaliq Urdu", "serif"],
        pashto: ["var(--font-pashto)", "Noto Naskh Arabic", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 2px 8px -2px rgba(10, 92, 46, 0.06), 0 4px 16px -4px rgba(15, 23, 42, 0.08)",
        cardHover: "0 8px 24px -4px rgba(10, 92, 46, 0.12), 0 12px 32px -4px rgba(15, 23, 42, 0.12)",
        elevated: "0 16px 40px -8px rgba(10, 92, 46, 0.16)",
        tile: "0 1px 2px rgba(6, 78, 50, 0.05), 0 6px 18px -8px rgba(6, 78, 50, 0.16)",
        tileHover: "0 4px 10px -2px rgba(6, 78, 50, 0.10), 0 18px 34px -14px rgba(6, 78, 50, 0.30)",
        badge: "0 12px 30px -10px rgba(6, 40, 26, 0.35)",
      },
      keyframes: {
        "ks-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        float: "ks-float 6s ease-in-out infinite",
        "float-slow": "ks-float 7.5s ease-in-out 1.2s infinite",
        "float-late": "ks-float 6.5s ease-in-out 2.4s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
