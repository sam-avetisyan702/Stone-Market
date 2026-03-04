/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Սա պետք է ընդգրկի բոլոր ֆայլերը src-ի մեջ
  ],
  theme: {
    extend: {
      colors: {
        primary: "#ff5733",
        secondary: {
          100: "#f1f5f9",
          900: "#0f172a",
        },
      },
      borderRadius: {
        "extra-large": "2rem",
      },
    },
  },
  plugins: [],
};
