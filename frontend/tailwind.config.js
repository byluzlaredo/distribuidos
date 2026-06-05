/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e40af',
        secondary: '#dc2626',
        success: '#16a34a',
        danger: '#dc2626',
        warning: '#ea580c',
        info: '#0284c7',
      },
      boxShadow: {
        'lg': '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
}
