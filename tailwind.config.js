/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      opacity: {
        2: '0.02',
        4: '0.04',
        6: '0.06',
        8: '0.08',
        12: '0.12',
        15: '0.15',
        18: '0.18',
        22: '0.22',
        28: '0.28',
        32: '0.32',
        65: '0.65',
        85: '0.85',
      },
      colors: {
        ink: {
          950: '#0a0807',
          900: '#0f0d0c',
          800: '#161311',
          700: '#1f1b18',
          600: '#2a2521',
          500: '#3a3430',
          400: '#5a514b',
          300: '#857a72',
        },
        cream: {
          50: '#fbf8f3',
          100: '#f5efe5',
          200: '#ebe1d0',
          300: '#dccdb4',
        },
        gold: {
          50: '#fbf6e9',
          100: '#f1e4be',
          200: '#e6cf8d',
          300: '#d8b65a',
          400: '#c9a14a',
          500: '#b8893a',
          600: '#9c6f2a',
          700: '#7a5520',
        },
        burgundy: {
          500: '#7a2932',
          600: '#5d1f26',
          700: '#421519',
        },
        terracotta: {
          400: '#c87b5a',
          500: '#a85f3f',
          600: '#864a31',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.3em',
      },
      boxShadow: {
        'soft': '0 4px 24px -8px rgba(0,0,0,0.12)',
        'glow': '0 0 60px -10px rgba(184, 137, 58, 0.45)',
        'card': '0 10px 40px -12px rgba(0,0,0,0.18)',
        'panel': '0 20px 60px -20px rgba(0,0,0,0.35)',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.18'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fadeIn 0.6s ease-out both',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.22,1,0.36,1) both',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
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
