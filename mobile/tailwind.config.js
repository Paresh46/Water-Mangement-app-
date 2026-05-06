/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0E3972",
        secondary: "#00E5FF",
        accent: "#FBBF24",
        background: "#F8FAFC",
        glass: "rgba(255, 255, 255, 0.7)",
      },
    },
  },
  plugins: [],
};
