/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#eff4ff', 100: '#dbe7ff', 600: '#2563eb', 700: '#1d4ed8' },
        fundo: '#f8fafc',
      },
    },
  },
  plugins: [],
};
