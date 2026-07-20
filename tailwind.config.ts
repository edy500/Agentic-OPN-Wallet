import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#07111f',
        panel: '#0d1b2d',
        panel2: '#10213a',
        line: 'rgba(148, 163, 184, 0.14)',
        accent: '#5eead4',
        accent2: '#60a5fa',
        danger: '#fb7185',
        warning: '#fbbf24'
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(94, 234, 212, 0.12), 0 24px 80px rgba(0, 0, 0, 0.35)'
      }
    }
  },
  plugins: []
};

export default config;
