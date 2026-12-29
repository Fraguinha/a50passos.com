import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  content: ["./index.html", "./*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./pages/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}", "./context/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  corePlugins: {
    container: false,
  },
  theme: {
    screens: {
      sm: "576px",
      md: "768px",
      lg: "992px",
      xl: "1200px",
    },
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "\"Segoe UI\"",
          "Roboto",
          "\"Helvetica Neue\"",
          "Arial",
          "\"Noto Sans\"",
          "\"Liberation Sans\"",
          "sans-serif",
          "\"Apple Color Emoji\"",
          "\"Segoe UI Emoji\"",
          "\"Segoe UI Symbol\"",
          "\"Noto Color Emoji\"",
        ],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        navy: {
          DEFAULT: "rgb(27 48 73)",
          light: "rgb(37 64 95)",
          dark: "rgb(23 41 62)",
          deep: "rgb(16 30 46)",
        },
        teal: {
          DEFAULT: "rgb(26 122 124)",
          dark: "rgb(19 97 99)",
        },
        mint: "rgb(200 215 215)",
        brown: "#A88F77",
        galaxia: {
          DEFAULT: "rgb(33 201 201)",
          dark: "rgb(28 178 178)",
        },
        whatsapp: {
          DEFAULT: "#25D366",
          dark: "#15803d",
          deep: "#166534",
        },
        info: "#17a2b8",
        success: "#28a745",
        danger: "#dc3545",
        warning: "#ffc107",
        light: "#f8f9fa",
        dark: "#343a40",
        body: "#212529",
        gray: {
          200: "#e9ecef",
          300: "#dee2e6",
          400: "#ced4da",
          600: "#6c757d",
          700: "#495057",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(16 30 46 / 0.06), 0 1px 3px rgb(16 30 46 / 0.08)",
        card: "0 1px 3px rgb(16 30 46 / 0.06), 0 6px 16px -4px rgb(16 30 46 / 0.10)",
        lift: "0 4px 8px -2px rgb(16 30 46 / 0.08), 0 16px 32px -8px rgb(16 30 46 / 0.18)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
