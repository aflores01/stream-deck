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
        deck: {
          bg: 'var(--deck-bg)',
          surface: 'var(--deck-surface)',
          border: 'var(--deck-border)',
          primary: 'var(--deck-primary)',
          text: 'var(--deck-text)',
          muted: 'var(--deck-muted)',
        },
      },
    },
  },
  plugins: [],
}
