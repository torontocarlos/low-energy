import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Calm, low-stimulation palette. Fatigued users; limited bandwidth.
        ink: "#1f2933",
        muted: "#52606d",
        faint: "#9aa5b1",
        line: "#e4e7eb",
        paper: "#fbfcfd",
        calm: {
          50: "#f3f8f8",
          100: "#e1efef",
          200: "#c4dede",
          400: "#6fb0b0",
          600: "#3f8585",
          700: "#336b6b",
        },
        // Canonical AHC accent (clinic-header dot + favicon tile), per the
        // shared style guide. Text stays AHC teal; only the dot is emerald.
        emerald: {
          500: "#10b981",
          600: "#059669",
        },
        warn: {
          50: "#fff8ed",
          200: "#fcd9a3",
          600: "#b5701a",
          700: "#8f560f",
        },
        urgent: {
          50: "#fdf3f3",
          200: "#f4c4c4",
          600: "#b53a3a",
          700: "#8f2a2a",
        },
      },
      fontFamily: {
        sans: ["var(--font-system)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
      },
      maxWidth: {
        readable: "42rem",
      },
    },
  },
  plugins: [],
};

export default config;
