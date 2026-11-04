/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: '#0B1020',
        surface: {
          DEFAULT: '#121A2E',
          raised: '#182238',
        },
        border: 'rgba(148, 163, 184, 0.14)',
        content: {
          primary: '#E5E7EB',
          secondary: '#94A3B8',
          muted: '#64748B',
        },
        accent: {
          indigo: '#6366F1',
          cyan: '#22D3EE',
        },
        risk: {
          high: '#F87171',
          medium: '#FBBF24',
          low: '#34D399',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      maxWidth: {
        container: '1200px',
      },
      borderRadius: {
        DEFAULT: '12px',
        card: '12px',
      },
      boxShadow: {
        card: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.04)',
        popover: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
}
