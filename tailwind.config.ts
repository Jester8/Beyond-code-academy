import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b0a12',
        violet: { DEFAULT: '#6d28d9', soft: '#efe8fd' },
        tangerine: { DEFAULT: '#FF4733', deep: '#c9301f', soft: '#ffe9e5' },
        lime: { DEFAULT: '#94CD01', deep: '#4b6900', soft: '#eff8d3' },
        paper: '#F4F4F1',
        line: '#dedcd6',
        muted: '#5f5b69',
      },
      fontFamily: {
        sans: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
        code: ['"Chakra Petch"', '"Manrope Variable"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
