/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f1faf2',
          100: '#dff5e2',
          200: '#c0eac8',
          300: '#90d7a0',
          400: '#5bbf72',
          500: '#3eaa59',
          600: '#2f8646',
          700: '#286a3c',
          800: '#245434',
          900: '#21462d'
        },
        accent: {
          500: '#ff7a00',
          600: '#df6700'
        }
      },
      boxShadow: {
        soft: '0 15px 35px -20px rgba(36, 84, 52, 0.35)'
      },
      animation: {
        floatIn: 'floatIn 400ms ease-out'
      },
      keyframes: {
        floatIn: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0px)' }
        }
      }
    }
  },
  plugins: []
}
