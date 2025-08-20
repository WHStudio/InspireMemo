import type { Config } from 'tailwindcss'
import typography from '@tailwindcss/typography'

export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#5B8CFF',
          50: '#F0F5FF',
          100: '#D6E4FF',
          200: '#ADC8FF',
          300: '#84A9FF',
          400: '#6690FF',
          500: '#5B8CFF',
          600: '#3D7BFF',
          700: '#2F54EB',
          800: '#1D39C4',
          900: '#10239E'
        }
      }
    }
  },
  plugins: [typography]
} satisfies Config
