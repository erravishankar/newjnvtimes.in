import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        midnight: '#090D16',
        cyanPulse: '#00F0FF',
        amberPulse: '#FFB020'
      },
      fontFamily: {
        sans: ['"Google Sans"', 'var(--font-plus-jakarta-sans)', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['"Google Sans"', 'var(--font-plus-jakarta-sans)', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

export default config;
