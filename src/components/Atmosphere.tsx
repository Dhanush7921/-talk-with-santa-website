import { useEffect, useRef } from 'react'
import { useOverlayOpen, usePageVisible, usePrefersReducedMotion } from '../lib/hooks'

type P = { x: number; y: number; r: number; vy: number; sway: number; phase: number; depth: number; kind: 0 | 1 | 2; a: number }

/**
 * Lightweight 2D-canvas Christmas atmosphere (no WebGL):
 * snowflakes of different sizes/speeds, fine powder, soft golden sparkles,
 * gentle wind and scroll parallax. Pauses when the tab is hidden or a
 * full-screen overlay (intro / lightbox) is open; static under reduced motion.
 */
export default function Atmosphere() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const visible = usePageVisible()
  const overlay = useOverlayOpen()
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now(), lastScroll = window.scrollY
    let parts: P[] = []
    const make = (kind: 0 | 1 | 2, anywhere = true): P => {
      const depth = Math.random()
      return {
        x: Math.random() * w, y: anywhere ? Math.random() * h : -10, depth, kind, phase: Math.random() * 6.28,
        r: kind === 0 ? 0.8 + depth * 1.7 : kind === 1 ? 0.35 + Math.random() * 0.6 : 0.7 + Math.random() * 1.1,
        vy: kind === 0 ? 18 + depth * 46 : kind === 1 ? 10 + Math.random() * 18 : 6 + Math.random() * 10,
        sway: 6 + Math.random() * 22, a: kind === 0 ? 0.45 + depth * 0.4 : kind === 1 ? 0.45 : 0,
      }
    }
    const target = () => {
      const area = w * h, small = w < 768
      return [Math.min(small ? 70 : 150, Math.round(area / 11000)), Math.min(small ? 90 : 200, Math.round(area / 8000)), small ? 10 : 22]
    }
    const resize = () => {
      const nw = window.innerWidth, nh = window.innerHeight
      if (parts.length && nw === w && Math.abs(nh - h) < 140 && nh <= h) { h = Math.max(h, nh); return } // mobile toolbar collapse: keep canvas
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      const sx = w ? nw / w : 1, sy = h ? nh / h : 1
      w = nw; h = nh
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
      c.style.width = `${w}px`; c.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      parts.forEach((p) => { p.x *= sx; p.y *= sy }) // keep existing flakes where they are
      const [fl, du, sp] = target()
      const keep = (k: 0 | 1 | 2, n: number) => { const cur = parts.filter((p) => p.kind === k); return cur.length >= n ? cur.slice(0, n) : [...cur, ...Array.from({ length: n - cur.length }, () => make(k))] }
      parts = [...keep(0, fl), ...keep(1, du), ...keep(2, sp)]
    }
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        if (p.kind === 2) {
          const tw = Math.max(0, Math.sin(t / 700 + p.phase))
          if (tw < 0.05) continue
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5)
          g.addColorStop(0, `rgba(255,226,150,${0.9 * tw})`); g.addColorStop(1, 'rgba(255,200,90,0)')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.283); ctx.fill()
          continue
        }
        ctx.globalAlpha = p.a
        ctx.fillStyle = '#ffffff'
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill()
        if (p.kind === 0 && p.r > 2) { ctx.globalAlpha = p.a * 0.18; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.8, 0, 6.283); ctx.fill() }
        ctx.globalAlpha = 1
      }
    }
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t
      const wind = Math.sin(t / 4200) * 14 + 6
      const sy = window.scrollY, dScroll = sy - lastScroll; lastScroll = sy
      for (const p of parts) {
        p.phase += dt
        p.y += p.vy * dt - dScroll * (0.15 + p.depth * 0.35) // scroll parallax
        p.x += (Math.sin(p.phase * 0.9) * p.sway + wind * (0.4 + p.depth)) * dt
        if (p.y > h + 12) Object.assign(p, make(p.kind, false))
        if (p.y < -14) p.y = h + 10
        if (p.x > w + 12) p.x = -10; else if (p.x < -12) p.x = w + 10
      }
      draw(t)
      raf = requestAnimationFrame(step)
    }
    resize()
    window.addEventListener('resize', resize)
    if (reduced) draw(0)
    else if (visible && !overlay) { last = performance.now(); raf = requestAnimationFrame(step) }
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [visible, overlay, reduced])

  return <canvas ref={canvas} aria-hidden="true" data-testid="snow" className="pointer-events-none fixed inset-0 z-30" />
}
