/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      colors: {
        primary: {
          50:  '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
        },
        charcoal: '#171717',
        canvas: '#FAFAF9',
        border: '#E7E5E4',
      },
      borderRadius: {
        'xl':  '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        'xs':       '0 1px 2px 0 rgba(23, 23, 23, 0.04)',
        'sm':       '0 1px 3px 0 rgba(23, 23, 23, 0.06), 0 1px 2px -1px rgba(23, 23, 23, 0.04)',
        'md':       '0 4px 6px -1px rgba(23, 23, 23, 0.06), 0 2px 4px -2px rgba(23, 23, 23, 0.04)',
        'lg':       '0 10px 15px -3px rgba(23, 23, 23, 0.07), 0 4px 6px -4px rgba(23, 23, 23, 0.04)',
        'card':     '0 1px 3px rgba(23, 23, 23, 0.05), 0 1px 2px rgba(23, 23, 23, 0.03)',
        'dropdown': '0 4px 16px rgba(23, 23, 23, 0.08), 0 1px 3px rgba(23, 23, 23, 0.04)',
        'focus':    '0 0 0 3px rgba(249, 115, 22, 0.20)',
      },
      animation: {
        'fade-in':    'fadeIn 0.2s ease-out',
        'slide-up':   'slideUp 0.2s ease-out',
        'slide-down': 'slideDown 0.18s ease-out',
        'scale-in':   'scaleIn 0.18s ease-out',
        'shimmer':    'shimmer 1.6s infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' },                              to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-6px)' },to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(0.98)' },    to: { opacity: '1', transform: 'scale(1)' } },
        shimmer:   { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
}
