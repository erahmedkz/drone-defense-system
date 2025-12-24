/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-tertiary': 'var(--bg-tertiary)',
        'border-default': 'var(--border-default)',
        'border-active': 'var(--border-active)',
        'border-warning': 'var(--border-warning)',
        'border-danger': 'var(--border-danger)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-accent': 'var(--text-accent)',
        'text-warning': 'var(--text-warning)',
        'text-danger': 'var(--text-danger)',
        cyan: 'var(--color-cyan)',
        green: 'var(--color-green)',
        yellow: 'var(--color-yellow)',
        orange: 'var(--color-orange)',
        red: 'var(--color-red)',
        magenta: 'var(--color-magenta)',
        blue: 'var(--color-blue)',
      },
      fontFamily: {
        orbitron: ['"Orbitron"', 'system-ui', 'sans-serif'],
        rajdhani: ['"Rajdhani"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
