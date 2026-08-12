/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f2f5fa',
          100: '#e3e9f2',
          200: '#c3d0e3',
          300: '#94aac9',
          400: '#5f7ea9',
          500: '#3d5f8a',
          600: '#2d4870',
          700: '#25395a',
          800: '#1e2c44',
          900: '#141d2e',
          950: '#0b111c',
        },
        accent: {
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#bcdcff',
          300: '#8ec5ff',
          400: '#59a5ff',
          500: '#3182f6',
          600: '#1d63e0',
          700: '#194fb5',
          800: '#1a4292',
          900: '#1b3a75',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 2px 8px rgba(15, 23, 42, 0.04)',
        card: '0 1px 2px rgba(15, 23, 42, 0.06), 0 4px 16px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 12px 28px -6px rgba(15, 23, 42, 0.16), 0 4px 10px -4px rgba(15, 23, 42, 0.08)',
        elevated: '0 24px 64px -12px rgba(11, 17, 28, 0.35)',
        'glow-accent': '0 8px 24px -4px rgba(49, 130, 246, 0.35)',
        'inner-soft': 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.75rem',
      },
      backgroundImage: {
        'mesh-hero':
          'radial-gradient(60% 60% at 15% 10%, rgba(49,130,246,0.14) 0%, rgba(49,130,246,0) 60%), radial-gradient(50% 50% at 85% 0%, rgba(29,99,224,0.10) 0%, rgba(29,99,224,0) 60%)',
        'grid-fade':
          'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 100%)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.5s ease-out both',
        float: 'float 5s ease-in-out infinite',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
