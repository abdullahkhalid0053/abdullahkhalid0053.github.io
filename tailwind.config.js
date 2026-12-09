/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#07080c',
        ink: '#0a0b0f',
        panel: '#11141b',
        paper: '#f4f4f2',
        dim: '#9a9ca3',
        blazer: {
          DEFAULT: '#84afe5',
          bright: '#8fbaf0',
          light: '#a3c4f1',
          mid: '#4f88d8',
          deep: '#2f66b8',
        },
      },
      fontFamily: {
        serif: ['"Newsreader Variable"', 'Newsreader', 'Georgia', 'serif'],
        sans: ['"Inter Tight Variable"', '"Inter Tight"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'Consolas', 'monospace'],
        script: ['"Mrs Saint Delafield"', 'cursive'],
      },
    },
  },
  plugins: [],
};
