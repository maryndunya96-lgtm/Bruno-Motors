/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101820',
          800: '#161F29',
          700: '#1D2833',
          600: '#26333F',
        },
        gold: {
          DEFAULT: '#D6A64F',
          light: '#E8C583',
          dark: '#B88A35',
        },
        ink: '#20252B',
        mist: '#F4F5F7',
        success: '#16A34A',
        danger: '#DC2626',
        warning: '#D97706',
      },
      fontFamily: {
        sans: ['Inter', 'System', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      borderRadius: {
        xl2: '20px',
      },
    },
  },
  plugins: [],
};
