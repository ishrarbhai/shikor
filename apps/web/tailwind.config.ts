import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  // Safelist new tokens so they're emitted even before any JSX uses them.
  // The `@apply bg-surface-raised` etc. inside globals.css aren't picked up
  // by the JIT scanner on the first compile after adding new theme colors.
  safelist: [
    "bg-surface", "bg-surface-raised",
    "text-fg", "text-muted", "text-subtle",
    "bg-accent", "text-accent", "border-accent", "ring-accent",
    "bg-accent-subtle", "border-accent-hover",
    "bg-success", "text-success", "border-success",
    "bg-warning", "text-warning", "border-warning",
    "bg-danger", "text-danger", "border-danger",
    "border-border-strong",
    "font-display", "font-sans",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "80rem",
      },
    },
    extend: {
      colors: {
        // Surface tokens — used for backgrounds and layered UI
        bg: "hsl(var(--bg) / <alpha-value>)",
        surface: "hsl(var(--surface) / <alpha-value>)",
        "surface-raised": "hsl(var(--surface-raised) / <alpha-value>)",
        // Foreground tokens — text hierarchy
        fg: "hsl(var(--fg) / <alpha-value>)",
        muted: "hsl(var(--muted-fg) / <alpha-value>)",
        subtle: "hsl(var(--subtle) / <alpha-value>)",
        // Borders
        border: "hsl(var(--border) / <alpha-value>)",
        "border-strong": "hsl(var(--border-strong) / <alpha-value>)",
        // Brand
        accent: "hsl(var(--accent) / <alpha-value>)",
        "accent-hover": "hsl(var(--accent-hover) / <alpha-value>)",
        "accent-fg": "hsl(var(--accent-fg) / <alpha-value>)",
        "accent-subtle": "hsl(var(--accent-subtle) / <alpha-value>)",
        // Feedback
        success: "hsl(var(--success) / <alpha-value>)",
        warning: "hsl(var(--warning) / <alpha-value>)",
        danger: "hsl(var(--danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
      },
      fontSize: {
        // Tighter, more premium scale
        "display-2xl": ["4.5rem", { lineHeight: "1.05", letterSpacing: "-0.035em", fontWeight: "500" }],
        "display-xl": ["3.5rem", { lineHeight: "1.1", letterSpacing: "-0.03em", fontWeight: "500" }],
        "display-lg": ["2.75rem", { lineHeight: "1.15", letterSpacing: "-0.025em", fontWeight: "500" }],
        "display-md": ["2.25rem", { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "500" }],
        "display-sm": ["1.75rem", { lineHeight: "1.25", letterSpacing: "-0.015em", fontWeight: "500" }],
      },
      borderRadius: {
        sm: "0.375rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        xs: "0 1px 2px 0 hsl(30 12% 14% / 0.04)",
        sm: "0 1px 2px 0 hsl(30 12% 14% / 0.05), 0 1px 3px 0 hsl(30 12% 14% / 0.06)",
        DEFAULT: "0 1px 3px 0 hsl(30 12% 14% / 0.06), 0 4px 12px -2px hsl(30 12% 14% / 0.05)",
        md: "0 4px 6px -1px hsl(30 12% 14% / 0.06), 0 8px 20px -4px hsl(30 12% 14% / 0.08)",
        lg: "0 10px 20px -4px hsl(30 12% 14% / 0.08), 0 20px 40px -8px hsl(30 12% 14% / 0.10)",
        xl: "0 20px 40px -8px hsl(30 12% 14% / 0.12), 0 32px 64px -16px hsl(30 12% 14% / 0.14)",
        "accent-glow": "0 0 0 1px hsl(var(--accent) / 0.15), 0 8px 24px -8px hsl(var(--accent) / 0.35)",
        "inner-line": "inset 0 0 0 1px hsl(var(--border))",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
        "in-out-quart": "cubic-bezier(0.76, 0, 0.24, 1)",
      },
      transitionDuration: {
        "250": "250ms",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fade-in 300ms ease-out both",
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
