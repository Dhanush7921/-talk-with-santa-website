import { setTheme, useTheme } from '../lib/theme'

/** Animated day/night switch: the sun sets into a crescent moon and stars appear. */
export default function ThemeToggle() {
  const theme = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? 'Switch to light (day) theme' : 'Switch to dark (night) theme'}
      title={dark ? 'Day mode' : 'Night mode'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="relative h-9 w-[54px] shrink-0 sm:w-[62px] overflow-hidden rounded-full border transition-colors duration-700 ease-out"
      style={{
        background: dark ? 'linear-gradient(135deg,#2a0610,#5e0c1f)' : 'linear-gradient(135deg,#ffe2b6,#ffc2c8)',
        borderColor: dark ? 'rgba(212,175,55,.55)' : 'rgba(255,255,255,.9)',
      }}
    >
      {/* stars */}
      {[[14, 9, 2], [22, 22, 1.5], [10, 25, 1.5], [30, 12, 1]].map(([x, y, r], i) => (
        <span key={i} aria-hidden className="absolute rounded-full bg-white transition-all duration-700"
          style={{ left: x, top: y, width: r * 2, height: r * 2, opacity: dark ? 0.9 : 0, transform: dark ? 'none' : 'translateY(8px)' }} />
      ))}
      {/* clouds */}
      <span aria-hidden className="absolute right-2 top-[18px] h-2.5 w-6 rounded-full bg-white/90 transition-all duration-700" style={{ opacity: dark ? 0 : 1, transform: dark ? 'translateX(14px)' : 'none' }} />
      {/* knob: sun → moon */}
      <span aria-hidden className="absolute top-1 grid h-7 w-7 place-items-center rounded-full transition-all duration-700 ease-out"
        style={{
          left: dark ? 'calc(100% - 32px)' : 4,
          background: dark ? 'radial-gradient(circle at 35% 35%,#fff8e1,#e9d8a6)' : 'radial-gradient(circle at 35% 35%,#fff3b0,#f6b73c)',
          boxShadow: dark ? '0 0 12px rgba(255,240,200,.6)' : '0 0 14px rgba(255,190,60,.8)',
          transform: `rotate(${dark ? 320 : 0}deg)`,
        }}>
        <span className="absolute h-7 w-7 rounded-full transition-all duration-700" style={{ background: dark ? '#5e0c1f' : 'transparent', transform: dark ? 'translate(7px,-5px) scale(.82)' : 'translate(26px,-20px) scale(.5)' }} />
      </span>
    </button>
  )
}
