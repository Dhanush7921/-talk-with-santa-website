import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { PROMO_VIDEOS, asset } from '../config/site'
import { usePageVisible } from '../lib/hooks'

export type VideoStageHandle = { playWithSound: () => void }

/**
 * Premium 9:16 promo player. Plays PROMO_VIDEOS in order and alternates
 * automatically with a cross-fade. Only one video ever plays at a time.
 * Muted autoplay; play/pause, sound, progress segments and manual switching.
 * Pauses when scrolled out of view, when the tab is hidden, or while the intro runs.
 */
const VideoStage = forwardRef<VideoStageHandle, { enabled: boolean }>(function VideoStage({ enabled }, ref) {
  const n = PROMO_VIDEOS.length
  const [idx, setIdx] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [muted, setMuted] = useState(true)
  const [inView, setInView] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [failed, setFailed] = useState<boolean[]>(() => PROMO_VIDEOS.map(() => false))
  const pageVisible = usePageVisible()
  const wrap = useRef<HTMLDivElement>(null)
  const vids = useRef<(HTMLVideoElement | null)[]>([])
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const shouldPlay = enabled && inView && pageVisible && !userPaused

  useEffect(() => {
    const el = wrap.current
    if (!el || !('IntersectionObserver' in window)) { setInView(true); return }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio >= 0.3), { threshold: [0, 0.3, 0.6] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // drive playback: the active video plays (if allowed); every other video is paused
  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (!v) return
      if (i !== idx) { v.pause(); return }
      v.muted = muted
      if (shouldPlay) {
        const p = v.play()
        if (p) p.then(() => setBlocked(false)).catch(() => setBlocked(true))
      } else v.pause()
    })
  }, [idx, shouldPlay, muted])

  // rewind the video that just faded out so it starts fresh next time
  useEffect(() => {
    const id = window.setTimeout(() => vids.current.forEach((v, i) => { if (v && i !== idx) v.currentTime = 0 }), 900)
    return () => window.clearTimeout(id)
  }, [idx])

  // progress segments (no React re-render per frame)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      bars.current.forEach((b, i) => {
        if (!b) return
        const v = vids.current[i]
        const p = i < idx ? 1 : i > idx ? 0 : v && v.duration ? v.currentTime / v.duration : 0
        b.style.transform = `scaleX(${p})`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [idx])

  const go = useCallback((i: number) => setIdx(((i % n) + n) % n), [n])
  useImperativeHandle(ref, () => ({
    playWithSound: () => { setUserPaused(false); setMuted(false); wrap.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
  }), [])

  const current = PROMO_VIDEOS[idx]
  const playing = shouldPlay && !blocked

  return (
    <figure className="w-full" aria-label="Promotional videos" data-testid="video-stage">
      <div ref={wrap} className="relative mx-auto aspect-[9/16] w-full overflow-hidden rounded-[30px] bg-[#1b0508] lg:rounded-[36px]"
        style={{ boxShadow: '0 40px 80px -30px rgba(40,0,8,.75), 0 0 0 1px rgba(255,214,140,.35), 0 0 60px -10px rgba(232,52,79,.35)' }}>
        {PROMO_VIDEOS.map((v, i) => (
          failed[i] ? (
            <img key={v.id} src={asset(v.poster)} alt="" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700" style={{ opacity: i === idx ? 1 : 0 }} />
          ) : (
            <video
              key={v.id}
              ref={(el) => { vids.current[i] = el }}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[800ms] ease-lux"
              style={{ opacity: i === idx ? 1 : 0, zIndex: i === idx ? 1 : 0 }}
              src={asset(v.src)}
              poster={asset(v.poster)}
              muted
              playsInline
              preload={!enabled ? 'none' : i === idx ? 'auto' : 'metadata'}
              aria-hidden={i !== idx}
              data-testid={`promo-${v.id}`}
              onEnded={() => { if (i === idx) go(idx + 1) }}
              onError={() => setFailed((f) => f.map((x, k) => (k === i ? true : x)))}
            />
          )
        ))}
        {(!playing && enabled) && (
          <button onClick={() => { setUserPaused(false); setBlocked(false); const v = vids.current[idx]; v?.play().catch(() => setBlocked(true)) }}
            className="absolute inset-0 z-10 grid place-items-center bg-black/15 transition-colors hover:bg-black/5" aria-label={`Play: ${current.title}`}>
            <span className="grid h-20 w-20 place-items-center rounded-full bg-white/90 text-[#b80f2b] shadow-2xl"><Play size={30} className="ml-1" fill="currentColor" /></span>
          </button>
        )}
      </div>

      {/* controls sit below the video so they never cover the video's own captions */}
      <div className="glass mx-auto mt-4 flex w-full items-center gap-2 rounded-full p-1.5 pl-3">
        <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Choose video">
          {PROMO_VIDEOS.map((v, i) => (
            <button key={v.id} role="tab" aria-selected={i === idx} aria-label={`Video ${i + 1}: ${v.title}`} onClick={() => go(i)}
              className="group flex h-8 flex-1 items-center">
              <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-ink/15 group-hover:bg-ink/25">
                <span ref={(el) => { bars.current[i] = el }} className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-red to-gold" style={{ transform: 'scaleX(0)' }} />
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => go(idx - 1)} className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-ink/10" aria-label="Previous video"><ChevronLeft size={18} /></button>
        <button onClick={() => setUserPaused((p) => !p)} className="grid h-10 w-10 place-items-center rounded-full bg-red text-white" aria-label={playing ? 'Pause video' : 'Play video'} data-testid="video-toggle">
          {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} className="ml-0.5" fill="currentColor" />}
        </button>
        <button onClick={() => go(idx + 1)} className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-ink/10" aria-label="Next video"><ChevronRight size={18} /></button>
        <button onClick={() => setMuted((m) => !m)} className="grid h-10 w-10 place-items-center rounded-full bg-ink/10 text-ink hover:bg-ink/20" aria-label={muted ? 'Turn sound on' : 'Mute'} aria-pressed={!muted} data-testid="video-sound">
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </div>
      <figcaption className="mt-2.5 text-center text-[11.5px] text-mute">
        <span className="font-semibold text-ink">{idx + 1}/{n} · {current.title}</span> — promotional animation, not footage of the physical product
      </figcaption>
    </figure>
  )
})

export default VideoStage
