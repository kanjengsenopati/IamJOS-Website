/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        iamjos: {
          navy: '#101D35',
          offwhite: '#F6F7F5',
          grey: '#A7B5C4',
          blue: '#3C7892',
          gold: '#B49A68',
        },
        primary: {
          50:  '#f0f4ff',
          100: '#dce6ff',
          200: '#bacfff',
          300: '#88aeff',
          400: '#5584ff',
          500: '#2f5ef7',
          600: '#1a3ded',
          700: '#132dd1',
          800: '#1527a9',
          900: '#162685',
          950: '#111852',
        },
        neutral: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,.06), 0 1px 2px -1px rgba(0,0,0,.06)',
        'card-hover': '0 4px 12px 0 rgba(0,0,0,.10)',
        'premium': '0 20px 60px -10px rgba(47,94,247,.15)',
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
