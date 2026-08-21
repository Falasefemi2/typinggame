/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { display: ['Nunito','sans-serif'], mono: ['JetBrains Mono','monospace'] },
      animation: {
        shake: 'shake 0.3s ease',
        bounceIn: 'bounceIn 0.5s ease',
        pulse2: 'pulse2 1s infinite',
      },
      keyframes: {
        shake: { '0%,100%':{transform:'translateX(0)'}, '25%':{transform:'translateX(-3px)'}, '75%':{transform:'translateX(3px)'} },
        bounceIn: { '0%':{transform:'scale(0.8)',opacity:'0'}, '60%':{transform:'scale(1.05)'}, '100%':{transform:'scale(1)',opacity:'1'} },
        pulse2: { '0%,100%':{opacity:'1'}, '50%':{opacity:'0.5'} },
      }
    },
  },
  plugins: [],
}
