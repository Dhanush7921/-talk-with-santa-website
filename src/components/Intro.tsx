import { SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { asset } from '../config/site'

/**
 * Cinematic intro film (pre-rendered from the real-time 3D scene, see tools/render-intro.mjs):
 * snowy mountains → forest flythrough → illuminated village → Santa reveal → gift opening →
 * TIERRA AUTOMATION branding → cross-fade into the homepage.
 * Landscape or portrait encode is chosen from the screen shape. Skippable; plays once per session.
 */
export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finished = useRef(false)
  const [failed, setFailed] = useState(false)
  const [portrait] = useState(() => window.innerHeight > window.innerWidth)
  const src = asset(portrait ? 'video/intro-portrait-1080.mp4' : 'video/intro-1080p.mp4')
  const poster = asset(portrait ? 'video/intro-portrait-poster.jpg' : 'video/intro-poster.jpg')

  const finish = () => {
    if (finished.current) return
    finished.current = true
    if (root.current) { root.current.style.transition = 'opacity .9s ease'; root.current.style.opacity = '0' }
    window.setTimeout(onDone, 920) // wall-clock based so a slow device can never trap visitors
  }

  useEffect(() => {
    document.body.classList.add('no-scroll')
    const v = video.current
    // if playback never starts (autoplay blocked, decode error), fall back quickly
    const start = window.setTimeout(() => { if (!v || v.currentTime < 0.1) setFailed(true) }, 3500)
    const failsafe = window.setTimeout(finish, 14000)
    v?.play().catch(() => setFailed(true))
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') finish() }
    window.addEventListener('keydown', onKey)
    return () => { window.clearTimeout(start); window.clearTimeout(failsafe); window.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll') }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!failed) return
    const id = window.setTimeout(finish, 2600)
    return () => window.clearTimeout(id)
  }, [failed]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className="fixed inset-0 z-[90] bg-[#050b1d]" role="dialog" aria-modal="true" aria-label="Opening film" data-testid="intro">
      {!failed ? (
        <video ref={video} className="absolute inset-0 h-full w-full object-cover" src={src} poster={poster}
          muted playsInline autoPlay preload="auto" aria-label="This Christmas, Santa Talks Back — opening film"
          onEnded={finish} onError={() => setFailed(true)} data-testid="intro-video" />
      ) : <LiteIntro />}
      <button onClick={finish} autoFocus className="glass absolute right-5 top-5 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold text-[#8e0b22]">
        Skip intro <SkipForward size={16} aria-hidden />
      </button>
      <a href="#book" onClick={finish} className="btn-primary absolute bottom-6 right-5 !py-2.5 !text-[14px]">Book now</a>
    </div>
  )
}

/** Lightweight intro for low-end / software-rendered devices: CSS gift box with golden light. */
function LiteIntro() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-[#fff8f2] via-[#ffecea] to-[#ffd9dd]">
      <div className="relative h-40 w-40" style={{ animation: 'riseIn 1s var(--ease) .3s both' }}>
        <div className="absolute -inset-16 rounded-full bg-gold/40 blur-3xl" style={{ animation: 'fadeIn 1s ease 2s both' }} />
        <div className="absolute bottom-0 left-0 h-28 w-40 rounded-lg bg-gradient-to-b from-[#c8102e] to-[#8e0b22] shadow-lift">
          <span className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gold" />
        </div>
        <div className="absolute left-[-8px] top-4 h-9 w-[176px] origin-bottom-left rounded-lg bg-gradient-to-b from-[#e0273f] to-[#c8102e] shadow-md"
          style={{ animation: 'lidOpen 1s var(--ease) 1.6s both' }}>
          <span className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-gold" />
        </div>
      </div>
    </div>
  )
}
