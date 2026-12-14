import { ChevronLeft, ChevronRight, Expand, Pause, Play, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { POSTERS, posterSrc, posterSrcSet, type Poster } from '../config/site'

function PosterPicture({ p, sizes, className, eager = false, style }: { p: Poster; sizes: string; className?: string; eager?: boolean; style?: React.CSSProperties }) {
  return (
    <picture>
      <source type="image/avif" srcSet={posterSrcSet(p.slug, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={posterSrcSet(p.slug, 'webp')} sizes={sizes} />
      <img src={posterSrc(p.slug, 960)} alt={p.alt} width={p.w} height={p.h} loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} style={style} draggable={false} />
    </picture>
  )
}

function Lightbox({ index, onClose, onIndex }: { index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const p = POSTERS[index]
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null)
  const [dragging, setDragging] = useState(false)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const go = useCallback((d: number) => { setZoom(1); setPan({ x: 0, y: 0 }); onIndex((index + d + POSTERS.length) % POSTERS.length) }, [index, onIndex])

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeBtn.current?.focus()
    document.body.classList.add('no-scroll')
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, z + 0.5))
      else if (e.key === '-') setZoom((z) => Math.max(1, z - 0.5))
    }
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); document.body.classList.remove('no-scroll'); prev?.focus() }
  }, [go, onClose])

  const down = (e: React.PointerEvent) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }; setDragging(true) }
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
    if (zoom > 1) setPan({ x: d.px + dx, y: d.py + dy })
  }
  const up = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; setDragging(false)
    if (!d) return
    const dx = e.clientX - d.x
    if (zoom === 1 && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) // touch / mouse swipe
  }
  const setZ = (z: number) => { setZoom(z); if (z === 1) setPan({ x: 0, y: 0 }) }

  return (
    <div role="dialog" aria-modal="true" aria-label={`Poster ${index + 1} of ${POSTERS.length}: ${p.title}`} className="fixed inset-0 z-[80] flex flex-col bg-[#2a0a11]/90 backdrop-blur-md" style={{ animation: 'fadeIn .25s ease both' }}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
        <p className="truncate text-[14px] font-medium"><span className="text-white/60">{index + 1} / {POSTERS.length}</span> · {p.title}</p>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setZ(Math.max(1, zoom - 0.5))} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40" aria-label="Zoom out" disabled={zoom <= 1}><ZoomOut size={18} /></button>
          <button onClick={() => setZ(Math.min(3, zoom + 0.5))} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40" aria-label="Zoom in" disabled={zoom >= 3}><ZoomIn size={18} /></button>
          <button ref={closeBtn} onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close gallery"><X size={20} /></button>
        </div>
      </div>
      <div className="relative flex-1 touch-none select-none overflow-hidden"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; setDragging(false) }}
        onDoubleClick={() => setZ(zoom > 1 ? 1 : 2)}
        onWheel={(e) => setZ(Math.min(3, Math.max(1, zoom - e.deltaY * 0.002)))}
        style={{ cursor: zoom > 1 ? 'grab' : 'zoom-in' }}>
        <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-6">
          <div style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`, transition: dragging ? 'none' : 'transform .35s var(--ease)' }} className="h-full">
            <PosterPicture key={p.slug} p={p} sizes="(max-width: 900px) 100vw, 60vw" eager className="h-full w-auto max-w-[94vw] rounded-xl object-contain shadow-2xl" style={{ animation: 'fadeIn .3s ease both' }} />
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); go(-1) }} onPointerDown={(e) => e.stopPropagation()} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#8e0b22] shadow-lg hover:bg-white sm:left-5" aria-label="Previous poster"><ChevronLeft size={24} /></button>
        <button onClick={(e) => { e.stopPropagation(); go(1) }} onPointerDown={(e) => e.stopPropagation()} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#8e0b22] shadow-lg hover:bg-white sm:right-5" aria-label="Next poster"><ChevronRight size={24} /></button>
      </div>
      <p className="pb-3 text-center text-[12px] text-white/60">Swipe or use arrow keys · double-tap or scroll to zoom</p>
    </div>
  )
}

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const rows = [POSTERS, [...POSTERS.slice(4), ...POSTERS.slice(0, 4)]]
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="relative overflow-hidden py-24 sm:py-28">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        <div>
          <p className="kicker reveal flex items-center gap-3 text-gold"><span className="h-px w-8 bg-current opacity-70" />Christmas 2026 campaign</p>
          <h2 id="gallery-title" className="h-section reveal mt-5" style={{ ['--d' as string]: '.1s' }}>Wait… <em className="text-gradient-red font-serif italic">Santa Can Talk?!</em></h2>
        </div>
        <button onClick={() => setPaused((v) => !v)} className="btn-soft reveal !px-5 !py-2.5 !text-[13.5px]" aria-pressed={paused} aria-controls="poster-marquee">
          {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />} {paused ? 'Play' : 'Pause'} scrolling
        </button>
      </div>
      <div id="poster-marquee" className={`mt-12 flex flex-col gap-5 ${paused ? 'marquee-paused' : ''}`}
        style={{ maskImage: 'linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)' }}>
        {rows.map((row, r) => (
          <ul key={r} className={`marquee flex w-max gap-5 ${r ? 'rev' : ''}`} style={{ ['--dur' as string]: r ? '70s' : '60s' }}>
            {[...row, ...row].map((p, i) => {
              const dup = i >= row.length
              return (
                <li key={`${p.slug}-${i}`} className="shrink-0" aria-hidden={dup}>
                  <button onClick={() => setOpen(POSTERS.indexOf(p))} tabIndex={dup ? -1 : 0} aria-label={`View poster: ${p.title}`}
                    className="group relative block overflow-hidden rounded-[24px] shadow-[0_18px_40px_-18px_rgba(90,8,20,.55)] ring-1 ring-black/5 transition-transform duration-700 ease-lux hover:-translate-y-1.5">
                    <picture>
                      <source type="image/avif" srcSet={`${posterSrc(p.slug, 480, 'avif')} 480w`} sizes="260px" />
                      <img src={posterSrc(p.slug, 480)} alt={dup ? '' : p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" draggable={false}
                        className="h-[300px] w-auto transition-transform duration-[1200ms] ease-lux group-hover:scale-105 md:h-[420px]" />
                    </picture>
                    <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#8e0b22] opacity-0 shadow transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"><Expand size={16} aria-hidden /></span>
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
      {open !== null && <Lightbox index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </section>
  )
}
