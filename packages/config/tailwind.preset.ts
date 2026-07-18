import type { Config } from "tailwindcss";

/**
 * Shared Tailwind preset for Nexus — encodes the design system from
 * docs/05-design-system.md so any app in the monorepo inherits the same tokens.
 */
export const preset: Partial<Config> = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        void: "#08090D",
        deep: "#0B0D13",
        surface: "#12141C",
        "surface-raised": "#171A24",
        ink: {
          primary: "#ECEEF4",
          secondary: "#A6ABBA",
          tertiary: "#6B7185",
          disabled: "#424757",
        },
        voice: "#3DD68C",
        unread: "#6EA8FF",
        mention: "#FFB454",
        danger: "#FF6B6B",
        ai: "#B794FF",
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
      borderRadius: { sm: "10px", md: "16px", lg: "22px", xl: "28px", pill: "999px" },
    },
  },
};
