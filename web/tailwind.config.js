/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFF9F2',
          100: '#FAF0E4',
          200: '#F2DFCA',
          300: '#E5C6A6',
        },
        espresso: {
          700: '#5A3828',
          800: '#3D2419',
          900: '#2B1810',
          950: '#1A0E09',
        },
        saffron: {
          400: '#FF8C42',
          500: '#E06214',
          600: '#C44F08',
          700: '#9B3B04',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
