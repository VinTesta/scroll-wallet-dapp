/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    colors: {
      'scroll-beige': '#FFF8F0',
      'scroll-orange': '#FF8A50',
      'scroll-dark': '#2D2D2D',
      'white': '#FFFFFF',
      'black': '#000000',
      'gray': {
        50: '#F9FAFB',
        100: '#F3F4F6',
        200: '#E5E7EB',
        300: '#D1D5DB',
        400: '#9CA3AF',
        500: '#6B7280',
        600: '#4B5563',
        700: '#374151',
      },
      'red': {
        500: '#EF4444',
      },
      'green': {
        500: '#10B981',
      },
      'blue': {
        50: '#EFF6FF',
        100: '#DBEAFE',
        500: '#3B82F6',
      },
      'orange': {
        50: '#FFF7ED',
        100: '#FFEDD5',
      },
    },
  },
  plugins: [],
}
