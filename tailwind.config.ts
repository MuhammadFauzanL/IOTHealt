import type { Config } from 'tailwindcss'

export default {
  content: [
    './app/**/*.{vue,ts,js}',
    './components/**/*.{vue,ts,js}',
    './composables/**/*.{ts,js}',
    './pages/**/*.{vue,ts,js}',
  ],
  theme: {
    extend: {
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      colors: {
        cream: '#F9F6F0',
        ink: '#2C2C2C',
        teal: {
          DEFAULT: '#3AAFA9',
          light: '#A8DEDA',
          dark: '#1E6E6B',
        },
        leaf: {
          DEFAULT: '#5C8B3A',
          light: '#A8CC7A',
          dark: '#2E5A1E',
        },
        amber: {
          hs: '#D4A853',
          light: '#F0D090',
          dark: '#A07020',
        },
        clay: '#C4673A',
        rose: '#E07060',
      },
      boxShadow: {
        hard: '4px 4px 0px #2C2C2C',
        'hard-sm': '2px 2px 0px #2C2C2C',
        'hard-lg': '6px 6px 0px #2C2C2C',
        'hard-teal': '4px 4px 0px #3AAFA9',
        'hard-leaf': '4px 4px 0px #5C8B3A',
        'hard-amber': '4px 4px 0px #D4A853',
      },
    },
  },
  plugins: [],
} satisfies Config
