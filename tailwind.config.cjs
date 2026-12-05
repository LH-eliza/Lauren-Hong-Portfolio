/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        accent: '#DE4343',
        black: '#1d1d1b',
      },
      screens: {
        wide: '1440px',
      },
      fontFamily: {
        castoro: ['Castoro', 'Georgia', 'serif'],
        vietnam: ['"Be Vietnam Pro"', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
