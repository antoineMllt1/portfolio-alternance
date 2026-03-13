/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FDFBF7',
          50: '#FFFFFF',
          100: '#FDFBF7',
          200: '#F5EFE1',
          300: '#EDE3CB',
        },
        navy: {
          DEFAULT: '#1A2238',
          50: '#F4F5F7',
          100: '#E4E7ED',
          800: '#2A3450',
          900: '#1A2238',
          950: '#0F1524',
        },
        terracotta: {
          DEFAULT: '#D87050',
          50: '#FCF3F0',
          100: '#F8E4DD',
          500: '#D87050',
          600: '#C25A3D',
          700: '#A1432A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      }
    },
  },
  plugins: [],
}
