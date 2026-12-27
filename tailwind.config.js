/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#090507',
          bg: '#0B0709',
          surface: '#120B0E',
          card: '#160E12',
          border: 'rgba(216, 185, 163, 0.12)',
        },
        burgundy: {
          50: '#FBF2F4',
          100: '#F4DEE3',
          200: '#EABDC6',
          300: '#DC93A3',
          400: '#C75D74',
          500: '#A82B48',
          600: '#8A1F37',
          700: '#6B1428',
          800: '#520D1D',
          900: '#380712',
          950: '#22040B',
          glow: 'rgba(138, 31, 55, 0.35)',
        },
        warm: {
          50: '#FAF6F2',
          100: '#F3ECE4',
          200: '#E8DCCF',
          300: '#D8B9A3',
          400: '#C7A287',
          500: '#B0886C',
          muted: 'rgba(216, 185, 163, 0.7)',
        }
      },
      fontFamily: {
        serif: ['"Bodoni Moda"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'sans-serif'],
        script: ['"Cormorant Upright"', '"MonteCarlo"', '"Great Vibes"', 'cursive'],
        display: ['"Cinzel"', '"Bodoni Moda"', 'serif'],
      },
      letterSpacing: {
        'super-wide': '0.25em',
        'extra-wide': '0.18em',
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'spin-very-slow': 'spin 30s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(3deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.08)' },
        }
      }
    },
  },
  plugins: [],
}
