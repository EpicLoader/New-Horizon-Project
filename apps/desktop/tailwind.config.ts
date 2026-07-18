import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Depth ramp — no pure black
        void: "#08090D",
        deep: "#0B0D13",
        surface: "#12141C",
        "surface-raised": "#171A24",
        hairline: "rgba(255,255,255,0.06)",
        // Text
        ink: {
          primary: "#ECEEF4",
          secondary: "#A6ABBA",
          tertiary: "#6B7185",
          disabled: "#424757",
        },
        // Structural accents (global, semantic)
        voice: "#3DD68C",
        unread: "#6EA8FF",
        mention: "#FFB454",
        danger: "#FF6B6B",
        ai: "#B794FF",
        // Per-Space accent palette (names)
        accent: {
          aurora: "#6EA8FF",
          ember: "#FF8A5C",
          verdant: "#4FD1A1",
          violet: "#B794FF",
          rose: "#FF7AA8",
          solar: "#FFC24D",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "SF Pro Text", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "SF Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-xl": ["2.5rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
        "display-lg": ["1.75rem", { lineHeight: "1.15", letterSpacing: "-0.01em", fontWeight: "700" }],
        "title-md": ["1.125rem", { lineHeight: "1.3", fontWeight: "600" }],
        "body-md": ["0.9375rem", { lineHeight: "1.5", fontWeight: "450" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.5", fontWeight: "450" }],
        "label-md": ["0.75rem", { lineHeight: "1.2", letterSpacing: "0.02em", fontWeight: "550" }],
        "mono-sm": ["0.75rem", { lineHeight: "1.4", fontWeight: "450" }],
      },
      borderRadius: {
        sm: "10px",
        md: "16px",
        lg: "22px",
        xl: "28px",
        pill: "999px",
      },
      spacing: {
        "2.5": "0.625rem",
        18: "4.5rem",
        22: "5.5rem",
      },
      boxShadow: {
        // Tinted shadows; --space-accent injected per Space root
        room: "0 8px 30px color-mix(in oklab, var(--space-accent) 18%, transparent), 0 2px 8px rgba(0,0,0,0.35)",
        float: "0 12px 40px color-mix(in oklab, var(--space-accent) 22%, transparent), 0 4px 12px rgba(0,0,0,0.45)",
        glow: "0 0 24px color-mix(in oklab, var(--space-accent) 40%, transparent)",
        "glow-voice": "0 0 28px rgba(61,214,140,0.45)",
        "glow-ai": "0 0 24px rgba(183,148,255,0.40)",
      },
      backdropBlur: {
        glass: "24px",
      },
      transitionTimingFunction: {
        organic: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        breathe: {
          "0%,100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.012)" },
        },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        breathe: "breathe 7s ease-in-out infinite",
        "spin-slow": "spin-slow 40s linear infinite",
        "pulse-ring": "pulse-ring 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
