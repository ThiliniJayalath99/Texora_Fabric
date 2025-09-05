import { colors, fonts } from './src/constants/theme';

/** @type {import('tailwindcss').Config} */
export default {
  important: true,
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: fonts,
      colors: colors,
    },
  },
};
