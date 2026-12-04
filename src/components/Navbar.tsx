import { CalendarHeart, ChevronDown, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { asset, posterSrc } from '../config/site'
import ThemeToggle from './ThemeToggle'

type MenuId = 'meet' | 'features' | 'gallery'
const ORDER: MenuId[] = ['meet', 'features', 'gallery']
const PAD = 20

const MEET_ROWS = [
  { title: 'Meet Santa', desc: 'An AI-powered Santa that greets every guest.', href: '#meet', img: 'santa-has-something-to-say' },
  { title: 'Talking Santa', desc: 'Listens, talks and answers questions.', href: '#talking', img: 'santa-can-talk' },
  { title: 'Gifting Santa', desc: 'Every conversation ends with a little magic.', href: '#gifting', img: 'psst-gift' },
  { title: 'How it works', desc: 'Meet, talk, receive a Christmas gift.', href: '#how', img: 'what-if-santa-could-talk' },
]
const FEATURE_CARDS = [
  { title: 'Ideal for', desc: 'Homes, malls, schools, offices and events.', href: '#ideal', img: 'say-hello' },
  { title: 'Limited stock', desc: 'Christmas 2026 Santas are limited.', href: '#stock', img: 'limited-santas' },
]
const GALLERY_LINKS = [
  { title: 'Campaign gallery', href: '#gallery' },
  { title: 'Watch demo', href: '#video' },
  { title: 'Book now', href: '#book' },
  { title: 'Contact', href: '#contact' },
]

export function Logo({ className = 'h-8' }: { className?: string }) {
  return (
    <img src={asset('brand/tierra-logo.webp')} alt="TIERRA AUTOMATION" className={`${className} w-auto select-none`}
      width={640} height={211} decoding="async" draggable={false} />
  )
}

export default function Navbar() {
  const header = useRef<HTMLElement>(null)
  const nav = useRef<HTMLElement>(null)
  const dd = useRef<HTMLDivElement>(null)
  const panels = useRef<Record<MenuId, HTMLDivElement | null>>({ meet: null, features: null, gallery: null })
  const triggers = useRef<Record<MenuId, HTMLButtonElement | null>>({ meet: null, features: null, gallery: null })
  const current = useRef<MenuId | null>(null)
  const closeTimer = useRef<number>(0)
  const [openId, setOpenId] = useState<MenuId | null>(null)
  const [activeRow, setActiveRow] = useState(0)
  const [sheet, setSheet] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const place = useCallback((id: MenuId) => {
    const panel = panels.current[id], trig = triggers.current[id], box = dd.current, h = header.current
    if (!panel || !trig || !box || !h) return
    const pw = panel.offsetWidth, ph = panel.offsetHeight
    const tr = trig.getBoundingClientRect(), hr = h.getBoundingClientRect()
    let x = tr.left - PAD
    x = Math.max(hr.left + 12, Math.min(x, hr.right - pw - 12))
    x -= (box.offsetParent || h).getBoundingClientRect().left
    box.style.setProperty('--x', `${x}px`)
    box.style.setProperty('--w', `${pw}px`)
    box.style.setProperty('--h', `${ph}px`)
  }, [])

  const close = useCallback(() => {
    dd.current?.classList.remove('open')
    if (current.current) panels.current[current.current]?.removeAttribute('data-state')
    current.current = null
    setOpenId(null)
  }, [])

  const open = useCallback((id: MenuId) => {
    window.clearTimeout(closeTimer.current)
    const box = dd.current
    if (!box || current.current === id) return
    const all = Object.values(panels.current).filter(Boolean) as HTMLDivElement[]
    const next = panels.current[id]!
    if (!current.current) {
      box.classList.add('instant', 'snap')
      all.forEach((p) => { p.classList.add('snap'); p.removeAttribute('data-state') })
      place(id)
      void box.offsetWidth
      box.classList.remove('snap'); all.forEach((p) => p.classList.remove('snap'))
      box.classList.add('open')
      requestAnimationFrame(() => box.classList.remove('instant'))
    } else {
      const dir = ORDER.indexOf(id) > ORDER.indexOf(current.current) ? 1 : -1
      panels.current[current.current]?.setAttribute('data-state', dir > 0 ? 'exit-left' : 'exit-right')
      next.classList.add('snap')
      next.setAttribute('data-state', dir > 0 ? 'exit-right' : 'exit-left')
      void next.offsetWidth
      next.classList.remove('snap')
      place(id)
    }
    next.setAttribute('data-state', 'active')
    current.current = id
    setOpenId(id)
  }, [place])

  const scheduleClose = useCallback((ms = 140) => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(close, ms)
  }, [close])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const was = current.current
      close(); setSheet(false)
      if (was) triggers.current[was]?.focus()
    }
    const onDown = (e: PointerEvent) => { if (nav.current && !nav.current.contains(e.target as Node)) close() }
    const onResize = () => { if (current.current) place(current.current) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('resize', onResize)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); window.removeEventListener('resize', onResize) }
  }, [close, place])

  const trig = (id: MenuId, label: string) => (
    <li>
      <button
        ref={(el) => { triggers.current[id] = el }}
        className="inline-flex items-center gap-1.5 py-2 text-[14.5px] font-medium text-ink/75 transition-colors hover:text-xred aria-expanded:text-xred"
        aria-expanded={openId === id} aria-haspopup="true" aria-controls={`p-${id}`}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') open(id) }}
        onClick={() => (current.current === id ? close() : open(id))}
      >
        {label}
        <ChevronDown size={14} className={`transition-transform duration-300 ease-out ${openId === id ? 'rotate-180' : ''}`} aria-hidden />
      </button>
    </li>
  )
  const plain = (href: string, label: string) => (
    <li>
      <a href={href} className="py-2 text-[14.5px] font-medium text-ink/75 transition-colors hover:text-xred" onPointerEnter={(e) => { if (e.pointerType === 'mouse') scheduleClose(60) }} onClick={close}>{label}</a>
    </li>
  )

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5" style={{ animation: 'riseIn .9s var(--ease) .2s backwards' }}>
      <div className={`relative mx-auto grid h-[64px] max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[22px] pl-4 pr-2.5 transition-all duration-500 sm:pl-5 ${scrolled ? 'glass-strong' : 'glass'}`}>
        <a href="#home" aria-label="Talk with Santa — Tierra Automation home" className="flex items-center gap-3 rounded-xl transition-colors dark:bg-white/95 dark:px-2 dark:py-1">
          <Logo className="h-7 sm:h-8" />
        </a>
        <nav ref={nav} aria-label="Main" className="hidden justify-self-center lg:block"
          onPointerEnter={() => window.clearTimeout(closeTimer.current)}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') scheduleClose() }}
          onBlur={(e) => { if (!nav.current?.contains(e.relatedTarget as Node)) scheduleClose(0) }}
        >
          <ul className="flex items-center gap-7">
            {plain('#home', 'Home')}
            {trig('meet', 'Meet Santa')}
            {trig('features', 'Features')}
            {trig('gallery', 'Gallery')}
            {plain('#video', 'Watch Demo')}
            {plain('#contact', 'Contact')}
          </ul>
          <div ref={dd} className="dd" id="dd">
            {/* MEET — list + image preview crossfade */}
            <div ref={(el) => { panels.current.meet = el }} id="p-meet" className="panel grid h-[340px] w-[640px] grid-cols-[250px_1fr]">
              <div className="flex flex-col gap-0.5 p-2">
                {MEET_ROWS.map((r, i) => (
                  <a key={r.title} href={r.href} onClick={close}
                    onPointerEnter={() => setActiveRow(i)} onFocus={() => setActiveRow(i)}
                    className={`flex flex-1 flex-col justify-center rounded-xl px-3 transition-colors duration-300 ${activeRow === i ? 'bg-blush' : ''}`}>
                    <strong className="mb-1 text-[15px] font-semibold text-royal">{r.title}</strong>
                    <span className="text-[13px] leading-snug text-ink/60">{r.desc}</span>
                  </a>
                ))}
              </div>
              <div className="d-media relative overflow-hidden rounded-r-[17px]" aria-hidden="true">
                {MEET_ROWS.map((r, i) => (
                  <img key={r.img} src={posterSrc(r.img, 480)} alt="" loading="lazy" className={activeRow === i ? 'is-active' : ''} style={{ objectPosition: '50% 30%' }} />
                ))}
                <div className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-16 bg-gradient-to-r from-white/70 to-transparent" />
              </div>
            </div>
            {/* FEATURES — photo cards */}
            <div ref={(el) => { panels.current.features = el }} id="p-features" className="panel grid h-[300px] w-[460px] grid-cols-2 gap-2 p-2">
              {FEATURE_CARDS.map((c) => (
                <a key={c.title} href={c.href} onClick={close} className="group relative isolate flex flex-col justify-end overflow-hidden rounded-xl p-3.5 text-white">
                  <img src={posterSrc(c.img, 480)} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" style={{ objectPosition: '50% 25%' }} />
                  <span className="absolute inset-0 -z-10 bg-gradient-to-t from-royal/95 via-royal/40 to-transparent" />
                  <strong className="mb-1 text-[15.5px] font-semibold">{c.title}</strong>
                  <span className="text-[13px] leading-snug text-white/80">{c.desc}</span>
                </a>
              ))}
            </div>
            {/* GALLERY — compact links */}
            <div ref={(el) => { panels.current.gallery = el }} id="p-gallery" className="panel flex h-[226px] w-[240px] flex-col gap-0.5 p-2">
              {GALLERY_LINKS.map((l) => (
                <a key={l.title} href={l.href} onClick={close} className="flex flex-1 items-center rounded-lg px-3 text-[15px] text-ink transition-colors hover:bg-blush focus-visible:bg-blush">{l.title}</a>
              ))}
            </div>
          </div>
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <ThemeToggle />
          <a href="#book" className="btn-primary !px-3.5 !py-2.5 !text-[14px] sm:!px-5">
            <CalendarHeart size={17} aria-hidden /> <span className="hidden min-[400px]:inline">Book Now</span>
          </a>
          <button className="grid h-10 w-10 place-items-center rounded-full bg-white/70 text-royal lg:hidden" aria-label={sheet ? 'Close menu' : 'Open menu'} aria-expanded={sheet} aria-controls="mobile-sheet" onClick={() => setSheet((v) => !v)}>
            {sheet ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* mobile sheet */}
        <div id="mobile-sheet" className={`glass-strong absolute left-0 right-0 top-[72px] max-h-[calc(100svh-96px)] overflow-auto rounded-2xl p-2.5 transition-all duration-500 ease-out lg:hidden ${sheet ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1.5 scale-[.98] opacity-0'}`}>
          {[
            { h: 'Explore', links: [['#home', 'Home'], ['#meet', 'Meet Santa'], ['#talking', 'Talking Santa'], ['#gifting', 'Gifting Santa'], ['#how', 'How it works']] },
            { h: 'Features', links: [['#ideal', 'Ideal for'], ['#stock', 'Limited stock'], ['#gallery', 'Gallery'], ['#video', 'Watch Demo']] },
            { h: 'Tierra Automation', links: [['#book', 'Book Now'], ['#contact', 'Contact']] },
          ].map((g) => (
            <div key={g.h}>
              <h3 className="mx-3 mb-1.5 mt-2.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink/50">{g.h}</h3>
              {g.links.map(([href, label]) => (
                <a key={href} href={href} onClick={() => setSheet(false)} className="block rounded-lg px-3 py-2.5 text-[15px] text-ink hover:bg-blush">{label}</a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}
