/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary medical blue palette – calming, trustworthy
        medical: {
          50: '#eff6ff',   // lightest
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6', // base
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // Accent teal, used for pharmacy sections
        pharmacy: {
          500: '#10b981',
          600: '#059669',
        },
        // Accent purple for pathology sections
        pathology: {
          500: '#6366f1',
          600: '#4f46e5',
        },
        // Warm amber for alerts / calls‑to‑action
        amber: {
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      // Glass‑morphism blur utilities
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
    },
  },
  plugins: [],
};
