/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#101014',
          50: '#2A2A32',
          100: '#22222A',
          200: '#1B1B22',
          300: '#15151B',
          400: '#101014',
          500: '#0A0A0D',
        },
        gold: {
          DEFAULT: '#D6A746',
          light: '#E8C472',
          pale: '#F3DFAA',
          dark: '#B38528',
          deep: '#8E671A',
        },
        ivory: {
          DEFAULT: '#F8F5EF',
          warm: '#F2ECE0',
          deep: '#E6DDD0',
          card: '#FDFBF7',
        },
        charcoal: {
          DEFAULT: '#202026',
          muted: '#5C5B63',
          soft: '#76747D',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        devanagari: ['"Noto Serif Devanagari"', '"Cormorant Garamond"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 24px 60px -18px rgba(16, 16, 20, 0.24)',
        'luxury-gold': '0 18px 48px -16px rgba(214, 167, 70, 0.32)',
        'glass-dark': '0 8px 32px rgba(0, 0, 0, 0.35)',
        editorial: '0 12px 40px -12px rgba(16, 16, 20, 0.12)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #F0D28A 0%, #D6A746 48%, #B28326 100%)',
        'obsidian-radial': 'radial-gradient(circle at 30% 20%, #232018 0%, #101014 60%)',
      },
      letterSpacing: {
        editorial: '0.24em',
        luxe: '0.18em',
      },
      animation: {
        'pulse-soft': 'pulseSoft 2.8s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.65' },
          '50%': { transform: 'scale(1.18)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
