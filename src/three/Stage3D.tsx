import { Canvas, type CanvasProps } from '@react-three/fiber'
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { deviceTier, hasWebGL, maxDpr } from '../lib/device'
import { useOverlayOpen, usePageVisible } from '../lib/hooks'

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err: unknown) { console.warn('[3D] falling back to static artwork:', err) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

type Props = Omit<CanvasProps, 'children' | 'fallback'> & {
  children: ReactNode
  fallback: ReactNode
  className?: string
  /** pause rendering when the container is off-screen */
  pauseOffscreen?: boolean
  label: string
}

/** Canvas wrapper: WebGL detection + fallback, DPR cap, pauses when hidden/off-screen. */
export function Stage3D({ children, fallback, className, pauseOffscreen = true, label, ...canvas }: Props) {
  const [ok] = useState(hasWebGL)
  const wrap = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(true)
  const visible = usePageVisible()
  const overlay = useOverlayOpen()
  const [tier] = useState(deviceTier)

  useEffect(() => {
    if (!pauseOffscreen || !wrap.current || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: '120px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [pauseOffscreen])

  if (!ok) return <div className={className}>{fallback}</div>
  const running = visible && onScreen && !overlay
  return (
    <div ref={wrap} className={className} role="img" aria-label={label}>
      <GLBoundary fallback={fallback}>
        <Canvas
          dpr={[1, maxDpr(tier)]}
          frameloop={running ? 'always' : 'never'}
          gl={{ antialias: tier !== 'low', alpha: true, powerPreference: 'high-performance' }}
          {...canvas}
        >
          {children}
        </Canvas>
      </GLBoundary>
    </div>
  )
}
