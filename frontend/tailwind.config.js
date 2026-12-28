/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'Manrope', 'Inter', 'sans-serif'],
      },
      colors: {
        legal: {
          dark: '#070A0F',
          obsidian: '#0B0F17',
          navy: '#0E1626',
          ivory: '#F7F4EB',
          'ivory-muted': '#E4DDD0',
          gold: '#C5A880',
          'gold-light': '#DFC299',
          'gold-dark': '#8A6D47',
          amber: '#D4AF37',
        }
      },
      animation: {
        'slow-zoom': 'slowZoom 20s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 1s ease-out forwards',
        'float-subtle': 'floatSubtle 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        slowZoom: {
          '0%': { transform: 'scale(1.04)' },
          '100%': { transform: 'scale(1.0)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatSubtle: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      }
    },
  },
  plugins: [],
}
