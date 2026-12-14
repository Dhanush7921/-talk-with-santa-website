import { SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { asset } from '../config/site'

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }

/**
 * Picks an intro rendition for this device (all encoded from the 4K masters):
 *  - portrait screens → 1080×1920 or 720×1280 @30fps
 *  - landscape → 1080p60 (strong desktop), 1080p30, or 720p30 (slow / low-memory / data-saver)
 * Returns null when the network is very slow, so the light CSS intro is used instead.
 */
export function pickIntroSource() {
  const nav = navigator as Nav
  const c = nav.connection
  if (c?.effectiveType === 'slow-2g' || c?.effectiveType === '2g') return null
  const low = !!c?.saveData || c?.effectiveType === '3g' || (nav.deviceMemory ?? 4) <= 2 || (nav.hardwareConcurrency ?? 4) <= 2
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  if (window.innerHeight > window.innerWidth) {
    const hi = !low && window.innerWidth * dpr >= 1000 && (nav.deviceMemory ?? 4) >= 4
    return { src: hi ? 'video/intro-portrait-1080p30.mp4' : 'video/intro-portrait-720p30.mp4', poster: 'video/intro-portrait-poster.jpg' }
  }
  const px = window.innerWidth * dpr
  const src = low || px < 1100 ? 'video/intro-720p30.mp4'
    : px >= 1600 && (nav.hardwareConcurrency ?? 4) >= 8 && (nav.deviceMemory ?? 8) >= 8 ? 'video/intro-1080p60.mp4'
      : 'video/intro-1080p30.mp4'
  return { src, poster: 'video/intro-poster.jpg' }
}

/**
 * 11 s cinematic intro film: mountains → forest → village → Santa → gift → TIERRA AUTOMATION.
 * - Starts on a poster identical to frame 0 (no black flash / jump).
 * - Watchdog: if playback hasn't started within 6 s, or stalls for 4 s, it hands over to the
 *   homepage (or the light CSS intro if the video failed outright).
 * - Cross-fades into the homepage ~0.8 s before the last frame, so there's no freeze at the end.
 * - Wall-clock timers only, so a slow device can never trap the visitor.
 */
export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const finished = useRef(false)
  const [source] = useState(pickIntroSource)
  const [mode, setMode] = useState<'video' | 'lite'>(source ? 'video' : 'lite')
  const [buffering, setBuffering] = useState(false)

  const finish = () => {
    if (finished.current) return
    finished.current = true
    if (root.current) { root.current.style.transition = 'opacity .8s cubic-bezier(.22,1,.36,1)'; root.current.style.opacity = '0' }
    window.setTimeout(() => { video.current?.pause(); onDone() }, 820)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') finish() }
    window.addEventListener('keydown', onKey)
    const failsafe = window.setTimeout(finish, 15000)
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(failsafe) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // video watchdog: never leave a frozen or black screen
  useEffect(() => {
    if (mode !== 'video') return
    const v = video.current
    if (!v) return
    let started = false
    let stallTimer = 0
    const startWatch = window.setTimeout(() => { if (!started) setMode('lite') }, 6000)
    const onPlaying = () => { started = true; setBuffering(false); window.clearTimeout(stallTimer) }
    const onWaiting = () => {
      if (!started) return
      setBuffering(true)
      window.clearTimeout(stallTimer)
      stallTimer = window.setTimeout(finish, 4000)
    }
    const onTime = () => { if (v.duration && v.currentTime >= v.duration - 0.8) finish() }
    v.addEventListener('playing', onPlaying)
    v.addEventListener('waiting', onWaiting)
    v.addEventListener('timeupdate', onTime)
    const p = v.play()
    if (p) p.catch(() => setMode('lite')) // autoplay blocked (e.g. low-power mode) → light intro
    return () => {
      window.clearTimeout(startWatch); window.clearTimeout(stallTimer)
      v.removeEventListener('playing', onPlaying); v.removeEventListener('waiting', onWaiting); v.removeEventListener('timeupdate', onTime)
    }
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  // light intro lasts 2.6 s
  useEffect(() => {
    if (mode !== 'lite') return
    const id = window.setTimeout(finish, 2600)
    return () => window.clearTimeout(id)
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className="fixed inset-0 z-[90] bg-[#03081c]" role="dialog" aria-modal="true" aria-label="Opening film" data-testid="intro" data-mode={mode}>
      {mode === 'video' && source ? (
        <video ref={video} className="absolute inset-0 h-full w-full object-cover" src={asset(source.src)} poster={asset(source.poster)}
          muted playsInline autoPlay preload="auto" disablePictureInPicture aria-label="This Christmas, Santa Talks Back — opening film"
          onEnded={finish} onError={() => setMode('lite')} data-testid="intro-video" />
      ) : <LiteIntro />}
      {buffering && <span aria-hidden className="absolute bottom-8 left-1/2 h-8 w-8 -translate-x-1/2 animate-spin rounded-full border-2 border-white/25 border-t-white" />}
      <button onClick={finish} autoFocus className="glass absolute right-4 top-4 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink sm:right-6 sm:top-6">
        Skip intro <SkipForward size={16} aria-hidden />
      </button>
    </div>
  )
}

/** Fallback when the film can't play: a short CSS gift reveal on the hero art. */
function LiteIntro() {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden bg-[#3a0410]" data-testid="intro-lite">
      <img src={asset('img/bg-hero-960.webp')} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" style={{ animation: 'kenburns 3s ease-out both' }} />
      <div className="relative px-6 text-center text-white" style={{ animation: 'riseIn 1s cubic-bezier(.22,1,.36,1) .2s both' }}>
        <img src={asset('img/santa-gold-480.webp')} alt="" className="mx-auto h-[34vh] w-auto drop-shadow-[0_20px_30px_rgba(0,0,0,.5)]" />
        <p className="kicker mt-4 text-[#f1d48f]">Tierra Automation presents</p>
        <p className="display sparkle-text mt-2 text-[40px] leading-none sm:text-[64px]">TALK WITH SANTA</p>
      </div>
    </div>
  )
}
