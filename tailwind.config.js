/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        snow: '#FFFFFF',
        frost: '#FFF8F8',
        blush: '#FFE8EC',
        rose: '#FFB8C1',
        xred: '#C81732',
        royal: '#8D1024',
        gold: '#D4AF37',
        ink: '#3A0D16',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 1px 0 rgba(255,255,255,.9) inset, 0 20px 50px -24px rgba(141,16,36,.35), 0 2px 8px rgba(141,16,36,.06)',
        lift: '0 30px 70px -30px rgba(141,16,36,.45)',
        btn: '0 1px 2px rgba(141,16,36,.25), 0 6px 14px -4px rgba(200,23,50,.45), inset 0 1px 0 rgba(255,255,255,.35)',
      },
      transitionTimingFunction: { out: 'cubic-bezier(.16,1,.3,1)', soft: 'cubic-bezier(.22,.61,.36,1)' },
    },
  },
  plugins: [],
}
