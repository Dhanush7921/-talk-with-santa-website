import { memo, useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../lib/hooks'

/**
 * Cinematic animated winter landscape behind the whole site.
 * Layered SVG/CSS parallax (sky → aurora → clouds → far/mid mountains → fog →
 * forests → illuminated village → foreground snow). Colours come from theme CSS
 * variables, so light/dark switch without re-rendering.
 */

const W = 1600, H = 900
function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 } }

function mountains(seed: number, base: number, amp: number, peaks: number) {
  const r = rng(seed)
  const pts: [number, number][] = [[-50, H]]
  const caps: string[] = []
  const step = (W + 100) / peaks
  for (let i = 0; i <= peaks; i++) {
    const px = -50 + i * step + (r() - 0.5) * step * 0.4
    const py = base - amp * (0.55 + r() * 0.45)
    const vx = px + step * (0.45 + r() * 0.1)
    const vy = base - amp * (0.1 + r() * 0.25)
    pts.push([px, py], [vx, vy])
    // jagged snow cap from the peak down ~30%
    const d = (base - py) * 0.32, w = step * 0.32
    caps.push(`M${px},${py} L${px + w * 0.55},${py + d * 0.75} L${px + w * 0.32},${py + d * 0.62} L${px + w * 0.15},${py + d} L${px - w * 0.05},${py + d * 0.7} L${px - w * 0.25},${py + d * 0.95} L${px - w * 0.5},${py + d * 0.68} Z`)
  }
  pts.push([W + 50, H])
  return { body: 'M' + pts.map(([x, y]) => `${x.toFixed(0)},${y.toFixed(0)}`).join(' L') + ' Z', caps: caps.join(' ') }
}

function forest(seed: number, base: number, size: number, gap: number, jitter: number, cap = 0.42) {
  const r = rng(seed)
  let d = '', snow = ''
  for (let x = -30; x < W + 30; x += gap * (0.7 + r() * 0.6)) {
    const s = size * (0.7 + r() * 0.6), y = base + (r() - 0.5) * jitter
    for (let k = 0; k < 3; k++) {
      const tw = s * (0.62 - k * 0.15), ty = y - s * (0.42 + k * 0.33), th = s * 0.52
      d += `M${(x - tw).toFixed(1)},${(ty + th).toFixed(1)} L${x.toFixed(1)},${ty.toFixed(1)} L${(x + tw).toFixed(1)},${(ty + th).toFixed(1)} Z `
      // snow resting on each tier: a small cap plus a soft drooping edge
      snow += `M${(x - tw * cap).toFixed(1)},${(ty + th * cap).toFixed(1)} L${x.toFixed(1)},${ty.toFixed(1)} L${(x + tw * cap).toFixed(1)},${(ty + th * cap).toFixed(1)} Q${x.toFixed(1)},${(ty + th * cap * 0.7).toFixed(1)} ${(x - tw * cap).toFixed(1)},${(ty + th * cap).toFixed(1)} Z `
    }
    d += `M${(x - s * 0.04).toFixed(1)},${y.toFixed(1)} h${(s * 0.08).toFixed(1)} v${(s * 0.18).toFixed(1)} h${(-s * 0.08).toFixed(1)} Z `
  }
  return { d, snow }
}

const SKY = mountains(11, 640, 380, 6)
const MID = mountains(29, 700, 260, 9)
const FAR_FOREST = forest(5, 735, 70, 26, 18)
const NEAR_FOREST = forest(17, 905, 210, 64, 30, 0.24)
const STARS = Array.from({ length: 90 }, (_, i) => { const r = rng(i * 97 + 3); return [r() * W, r() * 420, r() * 1.4 + 0.4, r() * 4] })
const HOUSES = [[300, 1], [380, 0.8], [470, 1.15], [560, 0.9], [980, 1.05], [1070, 0.85], [1150, 1.2], [1250, 0.95]] as const
const LIGHT_COLORS = ['#ffd36b', '#ff5a6e', '#7ff0c5', '#fff3c4', '#ff9f43']

function Village() {
  const base = 770
  return (
    <g>
      {HOUSES.map(([x, s], i) => {
        const w = 70 * s, h = 46 * s, rh = 34 * s
        return (
          <g key={i} transform={`translate(${x},${base})`}>
            <rect x={-w / 2} y={-h} width={w} height={h} fill="var(--bd-house)" />
            <path d={`M${-w / 2 - 8},${-h} L0,${-h - rh} L${w / 2 + 8},${-h} Z`} fill="var(--bd-roof)" />
            <path d={`M${-w / 2 - 8},${-h + 1} L0,${-h - rh} L${w / 2 + 8},${-h + 1}`} stroke="var(--bd-snow)" strokeWidth={7 * s} strokeLinejoin="round" fill="none" />
            <rect x={w * 0.18} y={-h - rh * 0.9} width={9 * s} height={20 * s} fill="var(--bd-house)" />
            {[-0.28, 0.12].map((wx, j) => (
              <rect key={j} className="bd-win" style={{ animationDelay: `${(i * 0.7 + j) % 5}s` }} x={w * wx} y={-h * 0.72} width={13 * s} height={14 * s} rx={2} fill="var(--bd-window)" />
            ))}
            <rect x={-6 * s} y={-h * 0.45} width={12 * s} height={h * 0.45} fill="var(--bd-roof)" opacity=".7" />
          </g>
        )
      })}
      {/* string lights between houses */}
      {[[300, 560], [980, 1250]].map(([a, b], k) => {
        const pts = Array.from({ length: 22 }, (_, i) => { const t = i / 21, x = a + (b - a) * t; return [x, base - 52 + Math.sin(t * Math.PI * 3) * -6 + 14 * Math.sin(t * Math.PI)] })
        return (
          <g key={k}>
            <path d={'M' + pts.map((p) => p.join(',')).join(' L')} stroke="var(--bd-wire)" strokeWidth="1.2" fill="none" />
            {pts.map(([x, y], i) => <circle key={i} className="bd-light" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }} cx={x} cy={y + 3} r="2.6" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} />)}
          </g>
        )
      })}
      {/* village Christmas tree */}
      <g transform={`translate(770,${base})`}>
        <path d="M0,-150 L42,-70 L24,-70 L58,-10 L-58,-10 L-24,-70 L-42,-70 Z" fill="var(--bd-forest-near)" />
        <path d="M0,-150 L18,-116 L-18,-116 Z" fill="var(--bd-snow)" />
        <rect x="-7" y="-10" width="14" height="14" fill="var(--bd-trunk)" />
        <path d="M-6,-162 l6,-12 l6,12 l-12,-7 h12 Z" fill="#f3d57a" className="bd-light" />
        {Array.from({ length: 26 }, (_, i) => { const t = i / 25, y = -140 + t * 125, w = 10 + t * 48; const x = Math.sin(i * 2.4) * w; return <circle key={i} className="bd-light" style={{ animationDelay: `${(i * 0.29) % 2}s` }} cx={x} cy={y} r="2.8" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} /> })}
      </g>
    </g>
  )
}

function WinterBackdrop() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    const el = root.current
    if (!el) return
    let raf = 0, px = 0, tx = 0
    const apply = () => {
      raf = 0
      px += (tx - px) * 0.08
      const vh = window.innerHeight
      el.style.setProperty('--sy', String(Math.min(window.scrollY, vh * 3)))
      el.style.setProperty('--px', px.toFixed(3))
      el.style.setProperty('--veil', Math.min(0.78, 0.06 + (window.scrollY / vh) * 0.55).toFixed(3))
      if (Math.abs(tx - px) > 0.002) raf = requestAnimationFrame(apply)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(apply) }
    const onMove = (e: PointerEvent) => { if (!reduced) { tx = (e.clientX / window.innerWidth) * 2 - 1; kick() } }
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', kick)
    apply()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', kick); window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', kick) }
  }, [reduced])

  const layer = (depth: number, children: React.ReactNode, extra = '') => (
    <div className={`bd-layer ${extra}`} style={{ transform: `translate3d(calc(var(--px, 0) * ${depth * -14}px), calc(var(--sy, 0) * ${-depth * 0.08}px), 0)` }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="h-full w-full">{children}</svg>
    </div>
  )

  return (
    <div ref={root} aria-hidden="true" className="winter-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden" data-testid="winter-backdrop">
      <div className="bd-sky absolute inset-0" />
      {layer(0.1, <g className="bd-stars">{STARS.map(([x, y, r, d], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" style={{ animationDelay: `${d}s` }} />)}</g>)}
      <div className="bd-aurora"><span /><span /><span /></div>
      <div className="bd-moon" />
      <div className="bd-clouds"><span /><span /><span /><span /></div>
      {layer(0.25, <><path d={SKY.body} fill="var(--bd-mtn-far)" /><path d={SKY.caps} fill="var(--bd-snow-far)" /></>)}
      {layer(0.45, <><path d={MID.body} fill="var(--bd-mtn-mid)" /><path d={MID.caps} fill="var(--bd-snow)" /></>)}
      <div className="bd-fog bd-fog-1" />
      {layer(0.65, <><path d={FAR_FOREST.d} fill="var(--bd-forest-far)" /><path d={FAR_FOREST.snow} fill="var(--bd-snow)" opacity=".75" /><rect x="0" y="740" width={W} height="160" fill="var(--bd-ground-far)" /></>)}
      {layer(0.8, <><Village /><path d={`M0,770 Q400,748 800,772 T${W},766 V${H} H0 Z`} fill="var(--bd-ground)" /></>)}
      <div className="bd-fog bd-fog-2" />
      {layer(1.1, <><path d={NEAR_FOREST.d} fill="var(--bd-forest-near)" /><path d={NEAR_FOREST.snow} fill="var(--bd-snow)" /><path d={`M0,880 Q300,840 620,872 T1200,860 T${W},850 V${H} H0 Z`} fill="var(--bd-ground-near)" /></>, 'bd-near')}
      <div className="bd-veil absolute inset-0" />
    </div>
  )
}

export default memo(WinterBackdrop)
