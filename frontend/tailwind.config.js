/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: {
          DEFAULT: '#141517',
          surface: '#1D1F22',
          border: '#2B2E33',
        },
        brand: {
          50: '#EFF7F6',
          100: '#D6EBE9',
          200: '#ADD7D3',
          300: '#7BBBB6',
          400: '#499D97',
          500: '#25827C',
          600: '#0F6B68',
          700: '#0B5552',
          800: '#08413F',
          900: '#052F2E',
          DEFAULT: '#0F6B68',
          hover: '#0B5552',
          soft: '#EAF5F4',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          secondary: '#EFECE6',
          background: '#F7F6F2',
        },
        borderline: '#E4E2DC',
        inktext: {
          primary: '#18181B',
          secondary: '#52525B',
          muted: '#71717A',
        },
        appsuccess: {
          DEFAULT: '#15803D',
          soft: '#ECF7EF',
        },
        appwarning: {
          DEFAULT: '#A16207',
          soft: '#FEF7E0',
        },
        apperror: {
          DEFAULT: '#B91C1C',
          soft: '#FDECEC',
        },
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
      },
      boxShadow: {
        'xs': '0 1px 2px rgba(24, 24, 27, 0.05)',
        'sm': '0 2px 6px rgba(24, 24, 27, 0.05)',
        'md': '0 8px 24px rgba(24, 24, 27, 0.06)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
