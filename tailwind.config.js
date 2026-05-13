/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#1F3864', light: '#2E4B8A' },
        fin: {
          blue: '#2E75B6',
          green: '#70AD47',
          red: '#C00000',
          orange: '#ED7D31',
          yellow: '#FFE699',
        },
      },
    },
  },
  plugins: [],
}
