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
        bg: {
          DEFAULT: 'var(--bg)',
          2: 'var(--bg-2)',
          3: 'var(--bg-3)',
          inset: 'var(--bg-inset)',
        },
        line: {
          DEFAULT: 'var(--line)',
          light: 'var(--line-light)',
          gold: 'var(--line-gold)',
        },
        text: 'var(--text)',
        muted: 'var(--muted)',
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          ink: 'var(--accent-ink)',
          gold: 'var(--accent-gold)',
        },
        champagne: {
          50: '#faf8f2',
          100: '#f4efe2',
          200: '#ebd9b8',
          300: '#e0c28d',
          400: '#d4af37',
          500: '#c89b3c',
          600: '#a67c2e',
        },
      },
      fontFamily: {
        editorial: ['"Playfair Display"', 'Georgia', 'serif'],
        cinzel: ['Cinzel', 'serif'],
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        md: '4px',
        lg: '8px',
      },
      maxWidth: {
        container: '1280px',
      },
      letterSpacing: {
        widest: '0.2em',
        mega: '0.28em',
      },
    },
  },
  plugins: [],
}
