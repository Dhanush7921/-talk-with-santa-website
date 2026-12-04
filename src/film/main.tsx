import '../index.css'
import { advance, Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { asset } from '../config/site'
import FilmScene, { FILM_DURATION } from './FilmScene'

/**
 * Frame-accurate renderer for the intro film. A headless browser calls
 * window.__film.render(t) for every frame and screenshots the page
 * (WebGL canvas + DOM branding overlay) at the master resolution.
 */
declare global { interface Window { __film?: { ready: boolean; duration: number; render: (t: number) => Promise<void> } } }

const ease = (x: number) => x * x * (3 - 2 * x)
const span = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)))

function Overlay({ t, portrait }: { t: number; portrait: boolean }) {
  const logo = ease(span(t, 9.8, 10.35))
  const h1 = ease(span(t, 10.0, 10.6))
  const sub = ease(span(t, 10.25, 10.8))
  const vignette = 0.35 + ease(span(t, 9.6, 10.6)) * 0.35
  const fadeIn = 1 - ease(span(t, 0, 0.6))
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(3,8,24,${vignette}) 100%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: '#050b1d', opacity: fadeIn }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: portrait ? '9%' : '12%', textAlign: 'center', fontFamily: '"Playfair Display", serif' }}>
        <div style={{ display: 'inline-flex', padding: '1.1vmin 2.2vmin', borderRadius: '1.6vmin', background: 'rgba(255,255,255,.94)', boxShadow: '0 1vmin 4vmin rgba(0,0,0,.35)', opacity: logo, transform: `translateY(${(1 - logo) * 2}vmin) scale(${0.94 + logo * 0.06})` }}>
          <img src={asset('brand/tierra-logo.webp')} alt="" style={{ height: portrait ? '6.2vmin' : '7vmin', width: 'auto' }} />
        </div>
        <h1 style={{ margin: '3vmin 4vmin 0', fontSize: portrait ? '10.5vmin' : '8.4vmin', lineHeight: 1.04, fontWeight: 600, color: '#f6dc96', textShadow: '0 0.5vmin 3vmin rgba(0,0,0,.6), 0 0 4vmin rgba(255,200,90,.35)', opacity: h1, transform: `translateY(${(1 - h1) * 3}vmin)`, filter: `blur(${(1 - h1) * 1.2}vmin)` }}>
          This Christmas,<br /><em style={{ color: '#ffd36b' }}>Santa Talks Back.</em>
        </h1>
        <div style={{ display: 'inline-block', marginTop: '2.6vmin', padding: '1.2vmin 3.2vmin', borderRadius: '999px', background: 'linear-gradient(180deg,#c8203f,#7d1028)', border: '0.25vmin solid rgba(244,214,140,.75)', color: '#fff', fontStyle: 'italic', fontSize: portrait ? '3.6vmin' : '2.9vmin', opacity: sub, transform: `translateY(${(1 - sub) * 2}vmin)` }}>
          Talking &amp; Gifting Santa — Christmas 2026
        </div>
      </div>
    </div>
  )
}

function Film() {
  const portrait = window.innerHeight > window.innerWidth
  const timeRef = useRef(0)
  const [t, setT] = useState(0)
  const [tick, setTick] = useState(0)
  const resolveRef = useRef<() => void>(undefined)
  useEffect(() => {
    if (resolveRef.current) { const r = resolveRef.current; resolveRef.current = undefined; requestAnimationFrame(() => r()) }
  }, [tick])
  useEffect(() => {
    window.__film = {
      ready: false,
      duration: FILM_DURATION,
      render: (time: number) => new Promise<void>((res) => {
        timeRef.current = time
        advance(time) // deterministic: sets R3F clock to `time` and renders once
        resolveRef.current = res
        setT(time)
        setTick((n) => n + 1) // always re-render, even when t repeats (e.g. frame 0)
      }),
    }
    Promise.all([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => { window.__film!.ready = true })
  }, [])
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Canvas frameloop="never" dpr={1} gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }} camera={{ position: [0, 10, 90], fov: 40 }}>
        <FilmScene timeRef={timeRef} portrait={portrait} />
      </Canvas>
      <Overlay t={t} portrait={portrait} />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Film />)
