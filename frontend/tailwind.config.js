/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--gm-brand-rgb) / <alpha-value>)",
        "background-light": "#ffffff",
        "background-dark": "#0E1619",
        "slate-deep": "#0B2F3D",
      },
      fontFamily: {
        display: ["Anek Latin Variable", "Segoe UI", "system-ui", "sans-serif"],
        serif: ["Anek Latin Variable", "Segoe UI", "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px",
      },
    },
  },
  plugins: [],
};
