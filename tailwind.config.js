/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#F8FAFC',
          900: '#FFFFFF',
          800: '#F8FAFC',
          700: '#F1F5F9',
          600: '#E2E8F0',
          500: '#CBD5E1',
          400: '#94A3B8',
          300: '#64748B',
        },
        warm: {
          50: '#0F172A',
          100: '#1E293B',
          200: '#334155',
          300: '#475569',
          400: '#64748B',
          500: '#94A3B8',
        },
        factor: {
          momentum: '#E8993E',
          'momentum-muted': '#D4872F',
          'momentum-bg': 'rgba(232, 153, 62, 0.10)',
          conversion: '#10B981',
          'conversion-muted': '#059669',
          'conversion-bg': 'rgba(16, 185, 129, 0.10)',
          engagement: '#8B5CF6',
          'engagement-muted': '#7C3AED',
          'engagement-bg': 'rgba(139, 92, 246, 0.10)',
        },
        coral: { DEFAULT: '#EF4444', muted: '#DC2626' },
        surface: {
          DEFAULT: '#FFFFFF',
          raised: '#FFFFFF',
          overlay: '#F8FAFC',
        },
        purple: {
          50: '#FAF5FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
          950: '#2E1065',
        },
      },
      fontFamily: {
        display: ['"Newsreader"', 'Georgia', 'serif'],
        body: ['"Outfit"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '0.9rem' }],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideRight: { '0%': { opacity: '0', transform: 'translateX(-12px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
}
