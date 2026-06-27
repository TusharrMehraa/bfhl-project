/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0A0C0F',
          900: '#0F1216',
          800: '#151921',
          700: '#1C212B',
          600: '#262C38',
          500: '#384151',
        },
        signal: {
          DEFAULT: '#3DE8C9',
          dim: '#1F8C7A',
          glow: '#7CFBE4',
        },
      },
      fontFamily: {
        display: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        body: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(61,232,201,0.15), 0 0 24px -4px rgba(61,232,201,0.35)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(61,232,201,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(61,232,201,0.06) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
