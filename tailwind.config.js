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
        void: {
          DEFAULT: '#0a0e17',
          50: '#111827',
          100: '#1a2332',
          200: '#243044',
        },
        gold: {
          DEFAULT: '#D4A843',
          50: '#FBF5E8',
          100: '#F3E4BF',
          500: '#D4A843',
          600: '#B8912E',
          700: '#8A6B1E',
        },
        classified: '#DC2626',
        declassified: '#22C55E',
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
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'scan': 'scan 4s linear infinite',
        'typewriter': 'typewriter 2s steps(40) forwards',
        'blink': 'blink 1s step-end infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'stamp': 'stamp 0.3s ease-out forwards',
        'glitch': 'glitch 0.3s ease-out',
        'reveal': 'reveal 0.6s ease-out forwards',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        typewriter: {
          'from': { width: '0' },
          'to': { width: '100%' },
        },
        blink: {
          '50%': { opacity: '0' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(212, 168, 67, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(212, 168, 67, 0.6)' },
        },
        stamp: {
          '0%': { transform: 'scale(3) rotate(-12deg)', opacity: '0' },
          '70%': { transform: 'scale(0.9) rotate(-12deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(-12deg)', opacity: '1' },
        },
        glitch: {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' },
        },
        reveal: {
          '0%': { clipPath: 'inset(0 100% 0 0)' },
          '100%': { clipPath: 'inset(0 0 0 0)' },
        },
      },
    },
  },
  plugins: [],
}
