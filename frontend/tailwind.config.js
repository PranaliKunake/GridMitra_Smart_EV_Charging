/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#10243A",
          800: "#142D46",
          700: "#1E3A5F",
          600: "#2B4C7E",
        },
        brand: {
          green: "#35D07F",
          greenHover: "#2BB86E",
          mint: "#E9F8EF",
          navy: "#10243A",
          midnight: "#142D46",
          bg: "#F5F8FA",
          muted: "#64748B",
          card: "#FFFFFF",
        },
        slate: {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 10px rgba(16, 36, 58, 0.05)',
        card: '0 4px 20px rgba(16, 36, 58, 0.08)',
        float: '0 10px 30px rgba(16, 36, 58, 0.12)',
        glow: '0 0 25px rgba(53, 208, 127, 0.35)',
      }
    },
  },
  plugins: [],
}
