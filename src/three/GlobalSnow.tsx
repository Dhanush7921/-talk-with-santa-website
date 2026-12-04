import { Canvas } from '@react-three/fiber'
import { Component, useState, type ReactNode } from 'react'
import { deviceTier, hasWebGL } from '../lib/device'
import { useOverlayOpen, usePageVisible, usePrefersReducedMotion } from '../lib/hooks'
import { SnowPoints } from './Snow'

/**
 * Site-wide 3D snowfall. A fixed, transparent canvas with pointer-events: none,
 * so it never blocks text, buttons, forms, scrolling or touch.
 */
class SnowBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err: unknown) { console.warn('[snow] using CSS fallback:', err) }
  render() { return this.state.failed ? <CssSnowFallback /> : this.props.children }
}

export default function GlobalSnow() {
  return <SnowBoundary><GlobalSnowCanvas /></SnowBoundary>
}

function GlobalSnowCanvas() {
  const [ok] = useState(hasWebGL)
  const [tier] = useState(deviceTier)
  const reduced = usePrefersReducedMotion()
  const visible = usePageVisible()
  const overlay = useOverlayOpen()
  if (!ok) return <CssSnowFallback />
  const count = reduced ? 350 : tier === 'high' ? 2000 : tier === 'mid' ? 1000 : 500
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[35]" data-testid="global-snow">
      <Canvas
        dpr={[1, Math.min(1.5, window.devicePixelRatio || 1)]}
        frameloop={visible && !reduced && !overlay ? 'always' : 'demand'}
        camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        style={{ pointerEvents: 'none' }}
      >
        <SnowPoints count={count} frozen={reduced} opacity={0.9} />
        {/* fine, plain powder snow */}
        <SnowPoints count={Math.round(count * 1.4)} frozen={reduced} opacity={0.75} size={0.32} plain cameraParallax={false} />
      </Canvas>
    </div>
  )
}

function CssSnowFallback() {
  return (
    <div aria-hidden="true" data-testid="global-snow" className="pointer-events-none fixed inset-0 z-[35] opacity-60"
      style={{
        backgroundImage:
          'radial-gradient(2px 2px at 20px 30px, #c9d3e3, transparent), radial-gradient(3px 3px at 120px 80px, #d8deea, transparent), radial-gradient(2px 2px at 220px 160px, #c9d3e3, transparent)',
        backgroundSize: '260px 220px',
      }} />
  )
}
