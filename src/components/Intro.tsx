import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { SkipForward } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { deviceTier, hasWebGL, maxDpr } from '../lib/device'
import IntroScene, { makeIntroState } from '../three/IntroScene'

/**
 * ~6.5s skippable cinematic intro:
 * winter landscape → camera glides through the forest → gift box appears →
 * lid opens with golden light → Santa rises and waves → headline → homepage.
 */
export default function Intro({ onDone }: { onDone: () => void }) {
  const s = useRef(makeIntroState())
  const root = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [tier] = useState(deviceTier)
  const [gl] = useState(hasWebGL)
  const finished = useRef(false)

  const finish = () => {
    if (finished.current) return
    finished.current = true
    if (root.current) {
      root.current.style.transition = 'opacity .6s ease'
      root.current.style.opacity = '0'
    }
    window.setTimeout(onDone, 620) // wall-clock based so slow GPUs can never trap visitors
  }

  useEffect(() => {
    document.body.classList.add('no-scroll')
    gsap.ticker.lagSmoothing(0) // follow real time even when frames are slow
    const failsafe = window.setTimeout(finish, 7200)
    const v = s.current
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: finish })
    tl.to(v, { camZ: 9, camX: 0.6, camY: 2.1, duration: 2.6, ease: 'power2.out' }, 0)
      .to(v, { gift: 1, duration: 0.9, ease: 'back.out(1.6)' }, 1.6)
      .to(v, { camZ: 5.6, camX: 0, camY: 1.9, duration: 2.4 }, 2.6)
      .to(v, { lid: 1, duration: 1.0, ease: 'power3.out' }, 2.9)
      .to(v, { light: 1, duration: 0.8 }, 2.9)
      .to(v, { santa: 1, duration: 1.1, ease: 'back.out(1.4)' }, 3.4)
      .to(v, { wave: 1, duration: 0.1 }, 4.0)
      .fromTo(title.current, { opacity: 0, y: 24, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }, 4.3)
      .to({}, { duration: 1.0 })
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') { tl.kill(); finish() } }
    window.addEventListener('keydown', onKey)
    return () => { tl.kill(); window.clearTimeout(failsafe); gsap.ticker.lagSmoothing(500, 33); window.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll') }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className="fixed inset-0 z-[90] bg-[#fff6f8]" role="dialog" aria-modal="true" aria-label="Opening animation" data-testid="intro">
      {gl && tier !== 'low' ? (
        <Canvas dpr={[1, Math.min(1.5, maxDpr(tier))]} camera={{ position: [-2.5, 3.2, 22], fov: 40, near: 0.1, far: 80 }} gl={{ antialias: true }}>
          <Suspense fallback={null}><IntroScene s={s} /></Suspense>
        </Canvas>
      ) : (
        <LiteIntro />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-[14%] px-6 text-center">
        <h2 ref={title} className="font-display text-[38px] font-semibold leading-tight text-royal opacity-0 drop-shadow-[0_2px_12px_rgba(255,255,255,.9)] sm:text-[62px]">
          This Christmas, <em className="red-text">Magic Talks Back.</em>
        </h2>
      </div>
      <button onClick={finish} autoFocus className="glass absolute right-5 top-5 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold text-royal hover:bg-white">
        Skip intro <SkipForward size={16} aria-hidden />
      </button>
      <a href="#book" onClick={finish} className="btn-primary absolute bottom-6 right-5 !py-2.5 !text-[14px]">Book now</a>
    </div>
  )
}

/** Lightweight intro for low-end / software-rendered devices: CSS gift box with golden light. */
function LiteIntro() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-white via-frost to-blush">
      <div className="relative h-40 w-40" style={{ animation: 'riseIn 1s var(--ease) .3s both' }}>
        <div className="absolute -inset-16 rounded-full bg-gold/40 blur-3xl" style={{ animation: 'fadeIn 1s ease 2s both' }} />
        <div className="absolute bottom-0 left-0 h-28 w-40 rounded-lg bg-gradient-to-b from-xred to-royal shadow-lift">
          <span className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gold" />
        </div>
        <div className="absolute left-[-8px] top-4 h-9 w-[176px] origin-bottom-left rounded-lg bg-gradient-to-b from-[#e0273f] to-xred shadow-md"
          style={{ animation: 'lidOpen 1s var(--ease) 1.6s both' }}>
          <span className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-gold" />
        </div>
      </div>
    </div>
  )
}
