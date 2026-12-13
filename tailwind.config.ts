import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--kept-background)',
        surface: 'var(--kept-surface)',
        elevated: 'var(--kept-elevated)',
        'surface-border': 'var(--kept-border)',
        primary: {
          DEFAULT: 'var(--kept-primary)',
          hover: 'var(--kept-primary-hover)',
        },
        accent: 'var(--kept-accent)',
        success: 'var(--kept-success)',
        danger: 'var(--kept-danger)',
        'text-primary': 'var(--kept-text-primary)',
        'text-secondary': 'var(--kept-text-secondary)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        heading: ['Sora', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(15, 8, 35, 0.35)',
        button: '0 2px 10px rgba(139, 92, 246, 0.35)',
      },
      borderRadius: {
        card: '16px',
        button: '12px',
      },
    },
  },
  plugins: [],
} satisfies Config;
