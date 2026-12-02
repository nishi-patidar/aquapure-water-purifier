/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0A192F',
          50: '#F6F4EF',
          100: '#EDEAE0',
          200: '#D6CEBF',
          300: '#94A3B8',
          400: '#475569',
          500: '#102A43',
          600: '#0A192F',
          700: '#071222',
          800: '#050C18',
          900: '#02060C',
        },
        secondary: {
          DEFAULT: '#102A43',
          50: '#F6F4EF',
          100: '#EDEAE0',
          500: '#102A43',
          600: '#0A192F',
        },
        sidebar: '#0A192F',
        'sidebar-hover': '#102A43',
        'sidebar-active': '#FAF9F6',
        offwhite: '#F6F4EF',
        alabaster: '#FAF8F5',
        sand: '#E6E2DA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 16px -2px rgba(10, 25, 47, 0.06)',
        'card-hover': '0 10px 24px -4px rgba(10, 25, 47, 0.1)',
      },
    },
  },
  plugins: [],
};
