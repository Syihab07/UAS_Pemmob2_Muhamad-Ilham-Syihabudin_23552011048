/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F1E7',
        ink: '#1B2E29',
        teal: {
          DEFAULT: '#1B3A34',
          light: '#25504A',
          dark: '#122622',
        },
        brass: {
          DEFAULT: '#B8863A',
          light: '#D6A85C',
          dark: '#8F6726',
        },
        clay: '#B4442E',
        leaf: '#3F7D58',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        tag: '0 2px 0 rgba(27,46,41,0.15)',
      },
    },
  },
  plugins: [],
}
