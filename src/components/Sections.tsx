import { Building2, Clapperboard, GraduationCap, Home, PartyPopper, Phone, ShoppingBag, TreePine, UtensilsCrossed } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CHRISTMAS_IST, CONTACT, STOCK, VIDEO, asset, posterSrc, telHref } from '../config/site'
import { SectionHead } from './Story'

/* ───────────── SECTION 08 — VIDEO SHOWCASE ───────────── */
export function VideoShowcase() {
  const vid = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [load, setLoad] = useState(false)
  const [failed, setFailed] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!VIDEO.src || !box.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLoad(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  const hasVideo = !!VIDEO.src && !failed
  const play = () => { const v = vid.current; if (!v) return; v.play().then(() => setPlaying(true)).catch(() => setFailed(true)) }

  return (
    <section id="video" aria-labelledby="video-title" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHead center id="video-title" eyebrow="Watch demo" title={<>See Santa <em className="red-text">in Action</em></>} />
        <div ref={box} className="reveal relative mt-10 aspect-video overflow-hidden rounded-[30px] bg-royal shadow-lift">
          {hasVideo ? (
            <>
              <video ref={vid} className="h-full w-full object-cover" controls={playing} playsInline preload="none"
                poster={asset(VIDEO.poster)} src={load ? asset(VIDEO.src!) : undefined}
                onError={() => setFailed(true)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)}>
                Your browser does not support HTML5 video.
              </video>
              {!playing && (
                <button onClick={play} className="group absolute inset-0 grid place-items-center bg-gradient-to-t from-royal/70 to-transparent" aria-label="Play the Talking Santa demo video">
                  <span className="relative grid h-24 w-24 place-items-center rounded-full bg-white/95 text-xred shadow-2xl transition-transform duration-500 group-hover:scale-110">
                    <span className="absolute inset-0 rounded-full border-2 border-white" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
                    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
                  </span>
                </button>
              )}
              {playing && (
                <button onClick={() => vid.current?.requestFullscreen?.()} className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-[13px] font-semibold text-royal">Full screen</button>
              )}
            </>
          ) : (
            <div className="relative grid h-full place-items-center">
              <img src={posterSrc('santa-has-something-to-say', 1600)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35 blur-[2px]" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-royal via-royal/70 to-royal/30" />
              <div className="relative px-6 text-center text-white">
                <Clapperboard size={44} className="mx-auto text-gold" aria-hidden />
                <p className="mt-4 font-display text-[30px] font-semibold sm:text-[40px]">Product demo coming soon</p>
                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/80">We’re filming Santa in action. Want a live demonstration now? Call or WhatsApp our team.</p>
                <a href={telHref} className="btn-ghost mt-6 !text-royal"><Phone size={16} aria-hidden /> Call {CONTACT.phoneDisplay}</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ───────────── SECTION 09 — IDEAL FOR ───────────── */
const AUDIENCES = [
  { icon: Home, t: 'Families', d: 'A magical Christmas moment for kids at home.' },
  { icon: TreePine, t: 'Christmas celebrations', d: 'The star attraction of any festive gathering.' },
  { icon: ShoppingBag, t: 'Shopping malls', d: 'Draw footfall and create shareable moments.' },
  { icon: GraduationCap, t: 'Schools', d: 'A delightful, interactive Christmas for students.' },
  { icon: Building2, t: 'Corporate celebrations', d: 'Office parties and family days with a twist.' },
  { icon: UtensilsCrossed, t: 'Restaurants & businesses', d: 'A festive welcome for guests and customers.' },
  { icon: PartyPopper, t: 'Event organizers', d: 'A ready-made highlight for Christmas events.' },
]
export function IdealFor() {
  return (
    <section id="ideal" aria-labelledby="ideal-title" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead center id="ideal-title" eyebrow="Ideal for" title={<>Made for every <em className="red-text">Christmas setting</em></>} lead="Suggested places where a Talking & Gifting Santa can bring joy this season." />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a, i) => (
            <li key={a.t} className={`glass sheen snow-cap reveal group rounded-[24px] p-6 transition-transform duration-500 ease-out hover:-translate-y-1 ${i === 6 ? 'sm:col-span-2 lg:col-span-1' : ''}`} style={{ ['--d' as string]: `${(i % 4) * 0.08}s` }}>
              <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-white to-blush shadow-glass">
                <a.icon size={26} className="text-xred transition-transform duration-500 group-hover:scale-110" aria-hidden />
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-gold" style={{ animation: 'twinkle 2.4s ease-in-out infinite', animationDelay: `${i * 0.3}s` }} />
              </span>
              <h3 className="mt-4 font-display text-[21px] font-semibold text-royal">{a.t}</h3>
              <p className="mt-1 text-[14.5px] leading-relaxed text-ink/70">{a.d}</p>
            </li>
          ))}
          <li className="reveal flex items-center justify-center rounded-[24px] border-2 border-dashed border-rose p-6 text-center">
            <a href="#book" className="text-[15px] font-semibold text-xred hover:underline">Planning something else? Tell us →</a>
          </li>
        </ul>
        <p className="mt-6 text-center text-[12.5px] text-ink/55">Suggested use cases only — not a list of existing customers.</p>
      </div>
    </section>
  )
}

/* ───────────── SECTION 10 — LIMITED STOCK + CHRISTMAS COUNTDOWN ───────────── */
function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id) }, [])
  const diff = Math.max(0, target - now)
  return { done: diff === 0, d: Math.floor(diff / 864e5), h: Math.floor((diff / 36e5) % 24), m: Math.floor((diff / 6e4) % 60), s: Math.floor((diff / 1e3) % 60) }
}

export function LimitedStock() {
  const c = useCountdown(CHRISTMAS_IST)
  const cells: [number, string][] = [[c.d, 'Days'], [c.h, 'Hours'], [c.m, 'Minutes'], [c.s, 'Seconds']]
  return (
    <section id="stock" aria-labelledby="stock-title" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="sheen reveal relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#d61f3c] via-xred to-royal p-7 text-white shadow-lift sm:p-12">
          <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold/30 blur-3xl" />
          <img src={posterSrc('limited-santas', 960)} alt="" aria-hidden className="pointer-events-none absolute -bottom-10 right-0 hidden h-[115%] w-auto opacity-25 mix-blend-luminosity lg:block" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 40%)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 40%)' }} />
          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#ffe9a8]">Limited stock</p>
            <h2 id="stock-title" className="mt-4 font-display text-[36px] font-semibold leading-[1.05] sm:text-[52px]">
              Limited Santas. <em className="gold-text">Make This Christmas Count.</em>
            </h2>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/85">{STOCK.available ? STOCK.note : STOCK.soldOutBadge}</p>
            <div className="mt-8">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/70">{c.done ? 'Merry Christmas from Tierra Automation!' : 'Countdown to Christmas Day · 25 Dec 2026 (IST)'}</p>
              <div className="mt-3 grid max-w-xl grid-cols-4 gap-2.5 sm:gap-4" role="timer" aria-live="off" aria-label={`${c.d} days, ${c.h} hours, ${c.m} minutes until Christmas Day`}>
                {cells.map(([v, l]) => (
                  <div key={l} className="rounded-2xl border border-white/25 bg-white/10 px-2 py-3 text-center backdrop-blur-sm sm:py-4">
                    <span className="block font-display text-[30px] font-semibold tabular-nums leading-none sm:text-[46px]">{String(v).padStart(2, '0')}</span>
                    <span className="mt-1.5 block text-[11px] font-medium uppercase tracking-wider text-white/70 sm:text-[12px]">{l}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-white/60">This counts down to Christmas Day itself — it is not a booking deadline.</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#book" className="btn-ghost !border-white/0 !bg-white !text-royal">Reserve Your Santa</a>
              <a href={telHref} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-white/10"><Phone size={16} aria-hidden /> Call to Book · {CONTACT.phoneDisplay}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

