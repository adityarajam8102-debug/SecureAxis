/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0a0b10',
        'bg-secondary': '#11131c',
        'bg-tertiary': '#181b28',
        'neon-blue': '#00f0ff',
        'neon-green': '#39ff14',
        'neon-purple': '#bd00ff',
        'neon-pink': '#ff007f',
        'text-primary': '#f1f5f9',
        'text-secondary': '#94a3b8',
        'text-muted': '#64748b',
        'border-glass': 'rgba(255, 255, 255, 0.08)',
      },
      boxShadow: {
        'blue': '0 0 15px rgba(0, 240, 255, 0.25)',
        'green': '0 0 15px rgba(57, 255, 20, 0.25)',
        'purple': '0 0 15px rgba(189, 0, 255, 0.25)',
      }
    },
  },
  plugins: [],
};
