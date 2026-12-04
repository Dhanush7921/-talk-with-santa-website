import { ChevronLeft, ChevronRight, Expand, Pause, Play, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { POSTERS, posterSrc, posterSrcSet, type Poster } from '../config/site'
import { SectionHead } from './Story'

function PosterPicture({ p, sizes, className, eager = false, style }: { p: Poster; sizes: string; className?: string; eager?: boolean; style?: React.CSSProperties }) {
  return (
    <picture>
      <source type="image/avif" srcSet={posterSrcSet(p.slug, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={posterSrcSet(p.slug, 'webp')} sizes={sizes} />
      <img src={posterSrc(p.slug, 960)} alt={p.alt} width={p.w} height={p.h} loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} style={style} draggable={false} />
    </picture>
  )
}

function Tilt({ children, onOpen, label }: { children: React.ReactNode; onOpen: () => void; label: string }) {
  const el = useRef<HTMLButtonElement>(null)
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !el.current) return
    const r = el.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.current.style.setProperty('--rx', `${-y * 6}deg`)
    el.current.style.setProperty('--ry', `${x * 8}deg`)
    el.current.style.setProperty('--px', `${-x * 14}px`)
    el.current.style.setProperty('--py', `${-y * 14}px`)
  }
  const leave = () => { ['--rx', '--ry', '--px', '--py'].forEach((v) => el.current?.style.setProperty(v, '0')) }
  return (
    <button ref={el} onPointerMove={move} onPointerLeave={leave} onClick={onOpen} aria-label={`Open poster: ${label}`}
      className="group relative block w-full overflow-hidden rounded-[22px] bg-blush shadow-glass transition-[transform,box-shadow] duration-500 ease-out hover:shadow-lift"
      style={{ transform: 'perspective(900px) rotateX(var(--rx,0)) rotateY(var(--ry,0))' }}>
      <div className="transition-transform duration-500 ease-out" style={{ transform: 'translate3d(var(--px,0),var(--py,0),0) scale(1.06)' }}>{children}</div>
      <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-royal opacity-0 shadow transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"><Expand size={16} aria-hidden /></span>
    </button>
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
        <button onClick={(e) => { e.stopPropagation(); go(-1) }} onPointerDown={(e) => e.stopPropagation()} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-royal shadow-lg hover:bg-white sm:left-5" aria-label="Previous poster"><ChevronLeft size={24} /></button>
        <button onClick={(e) => { e.stopPropagation(); go(1) }} onPointerDown={(e) => e.stopPropagation()} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-royal shadow-lg hover:bg-white sm:right-5" aria-label="Next poster"><ChevronRight size={24} /></button>
      </div>
      <p className="pb-3 text-center text-[12px] text-white/60">Swipe or use arrow keys · double-tap or scroll to zoom</p>
    </div>
  )
}

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const row = [...POSTERS, ...POSTERS]
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead id="gallery-title" eyebrow="Christmas 2026 campaign" title={<>The <em className="red-text">Santa</em> Gallery</>} lead="Our official Talking & Gifting Santa campaign posters. Tap any poster to view it full screen." />
          <button onClick={() => setPaused((v) => !v)} className="btn-ghost !px-4 !py-2 !text-[13px]" aria-pressed={paused} aria-controls="poster-marquee">
            {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />} {paused ? 'Play marquee' : 'Pause marquee'}
          </button>
        </div>
      </div>

      {/* infinite marquee */}
      <div id="poster-marquee" className={`relative mt-10 ${paused || hover ? 'marquee-paused' : ''}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
        style={{ maskImage: 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)' }}>
        <ul className="marquee-track flex w-max gap-5 py-4">
          {row.map((p, i) => (
            <li key={`${p.slug}-${i}`} aria-hidden={i >= POSTERS.length} className="shrink-0">
              <button onClick={() => setOpen(i % POSTERS.length)} tabIndex={i >= POSTERS.length ? -1 : 0} aria-label={`Open poster: ${p.title}`}
                className="block overflow-hidden rounded-2xl shadow-lift transition-transform duration-500 ease-out hover:-translate-y-1.5">
                <picture>
                  <source type="image/avif" srcSet={`${posterSrc(p.slug, 480, 'avif')} 480w`} sizes="240px" />
                  <img src={posterSrc(p.slug, 480)} alt={i < POSTERS.length ? p.alt : ''} width={p.w} height={p.h} loading="lazy" decoding="async" className="h-[300px] w-auto md:h-[380px]" draggable={false} />
                </picture>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* masonry */}
      <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5 [&>li]:break-inside-avoid">
          {POSTERS.map((p, i) => (
            <li key={p.slug} className="reveal" style={{ ['--d' as string]: `${(i % 3) * 0.1}s` }}>
              <Tilt onOpen={() => setOpen(i)} label={p.title}>
                <PosterPicture p={p} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 400px" className="h-auto w-full" />
              </Tilt>
              <p className="mt-2 px-1 text-[14px] font-medium text-royal">{p.title}</p>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && <Lightbox index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </section>
  )
}
