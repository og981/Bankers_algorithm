/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        swiss: {
          bg: '#F6F6F4',
          surface: '#FFFFFF',
          ink: '#0A0A0A',
          muted: '#525252',
          subtle: '#737373',
          rule: '#E5E5E5',
          red: '#DC2626',
        },
      },
    },
  },
  plugins: [],
};

