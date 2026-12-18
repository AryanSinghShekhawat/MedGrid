/** @type {import('tailwind.config.js')} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          900: '#0B4F4F',
          800: '#0F6E6E',
          700: '#128080',
          600: '#1A9494',
          100: '#D6EAEA',
          50: '#EDF6F6',
        },
        surface: '#F7F8FA',
        amber: { 600: '#D97706', 50: '#FFF8EB' },
        coral: { 600: '#DC2626', 50: '#FDEDED' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,110,110,0.06), 0 4px 12px rgba(15,110,110,0.06)',
        pop: '0 8px 30px rgba(15,110,110,0.12)',
      },
    },
  },
  plugins: [],
};
