/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Fraunces"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        display: ['"Fraunces"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '"Noto Sans Devanagari"', 'Inter', 'sans-serif'],
      },
      colors: {
        legal: {
          dark: '#1F242D',
          obsidian: '#242933',
          navy: '#2B313D',
          ivory: '#F2EFE9',
          'ivory-muted': '#B4AFA6',
          gold: '#C18A56',
          'gold-light': '#D4A578',
          'gold-dark': '#8E5B2D',
          amber: '#B5533C',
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
