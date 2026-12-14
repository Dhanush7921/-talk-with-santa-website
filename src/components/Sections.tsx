import { Ear, Gift, MessageCircleQuestion, Mic, Phone, PlayCircle, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CHRISTMAS_IST, CONTACT, STOCK, asset, img, imgSet, posterSrc, telHref } from '../config/site'
import VideoStage, { type VideoStageHandle } from './VideoStage'


/** Full-bleed responsive background art with optional scroll parallax. */
export function BgArt({ name, alt = '', parallax = 0, position = 'center', className = '' }: { name: string; alt?: string; parallax?: number; position?: string; className?: string }) {
  // className animates the wrapper; parallax moves the image itself, so they never fight over `transform`
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (!parallax || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return
        const r = el.parentElement!.getBoundingClientRect()
        if (r.bottom < 0 || r.top > window.innerHeight) return
        el.style.transform = `translate3d(0, ${(r.top * -parallax).toFixed(1)}px, 0) scale(1.12)`
      })
    }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on) }
  }, [parallax])
  return (
    <div aria-hidden={!alt} className={`absolute inset-0 -z-20 overflow-hidden ${className}`}>
      <picture>
        <source type="image/avif" srcSet={imgSet(name, [960, 1672], 'avif')} sizes="100vw" />
        <img ref={ref} src={img(name, 1672)} srcSet={imgSet(name, [960, 1672])} sizes="100vw" alt={alt} decoding="async"
          className="absolute inset-0 h-full w-full object-cover will-change-transform" style={{ objectPosition: position, transform: parallax ? 'scale(1.12)' : undefined }} />
      </picture>
    </div>
  )
}

function Kicker({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <p className={`kicker reveal flex items-center gap-3 ${light ? 'text-[#f1d48f]' : 'text-gold'}`}><span className="h-px w-8 bg-current opacity-70" />{children}</p>
}

export function HurryBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`hurry ${className}`} data-testid="hurry">
      <span className="dot" aria-hidden />
      {STOCK.available ? STOCK.badge : STOCK.soldOutBadge}
      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] tracking-[0.16em]">Hurry up</span>
    </span>
  )
}

/* ─────────────── 02 · HERO ─────────────── */
export function Hero({ videoEnabled, introActive = false }: { videoEnabled: boolean; introActive?: boolean }) {
  const stage = useRef<VideoStageHandle>(null)
  return (
    <section id="home" aria-labelledby="hero-title" data-intro={introActive ? 'on' : 'off'} className="relative isolate overflow-hidden text-white">
      <BgArt name="bg-hero" parallax={0.18} position="60% 70%" className="hero-kenburns" />
      {/* veils, aurora, fog and twinkling lights */}
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: 'var(--hero-veil)' }} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48" style={{ background: 'linear-gradient(180deg, transparent, rgb(var(--bg)))' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="aurora-band left-[30%] top-[-12%] h-[42%] w-[55%] bg-[radial-gradient(ellipse,rgba(255,90,90,.55),transparent_65%)]" />
        <span className="aurora-band left-[55%] top-[-6%] h-[36%] w-[40%] bg-[radial-gradient(ellipse,rgba(255,190,90,.4),transparent_65%)]" style={{ animationDuration: '19s', animationDelay: '-6s' }} />
        <span className="fog-band bottom-[18%] h-[22%]" />
        {[[72, 63], [78, 60], [84, 62], [88, 58], [66, 70], [92, 66], [8, 72], [14, 76], [20, 70]].map(([x, y], i) => (
          <span key={i} className="twinkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.6}s` }} />
        ))}
      </div>

      <div className="mx-auto grid min-h-[100svh] max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 pb-28 pt-24 lg:pb-32 sm:px-8 lg:grid-cols-[1.15fr_minmax(300px,380px)] lg:gap-16 lg:pt-16 xl:grid-cols-[1.15fr_400px]">
        <div className="min-w-0 max-w-[620px]">
          <a href="#home" className="mb-10 inline-flex rounded-2xl bg-white/95 px-3 py-2 shadow-lg" style={{ animation: 'riseIn .9s var(--ease) .1s both' }} aria-label="Tierra Automation">
            <img src={asset('brand/tierra-logo.webp')} alt="TIERRA AUTOMATION" width={640} height={211} className="h-8 w-auto sm:h-9" />
          </a>
          <p className="kicker text-[#f1d48f]" style={{ animation: 'riseIn .9s var(--ease) .2s both' }}>Tierra Automation presents</p>
          <h1 id="hero-title" className="mt-4" style={{ animation: 'riseIn 1s var(--ease) .3s both' }}>
            <span className="display sparkle-text block text-[54px] leading-[.92] tracking-[-0.03em] sm:text-[84px] xl:text-[104px]">TALK WITH SANTA</span>
            <span className="display mt-4 block text-[26px] font-normal leading-[1.12] text-white/95 sm:text-[36px]">
              This Christmas, <em className="font-serif italic text-[#ffd98f]">Magic</em> Talks Back.
            </span>
          </h1>
          <p className="mt-5 max-w-[500px] text-[16px] leading-relaxed text-white/85 sm:text-[17.5px]" style={{ animation: 'riseIn 1s var(--ease) .45s both' }}>
            Meet your AI-powered Talking &amp; Gifting Santa. Ask questions, enjoy magical conversations and discover Christmas surprises.
          </p>
          <div className="mt-7" style={{ animation: 'riseIn 1s var(--ease) .55s both' }}><HurryBadge /></div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row" style={{ animation: 'riseIn 1s var(--ease) .65s both' }}>
            <a href="#book" className="btn-primary"><Gift size={18} aria-hidden /> Book Your Santa</a>
            <button type="button" onClick={() => stage.current?.playWithSound()} className="btn-glass"><PlayCircle size={18} aria-hidden /> Watch Promo</button>
          </div>
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70" style={{ animation: 'riseIn 1s var(--ease) .75s both' }}>
            <span>Listens</span><span>·</span><span>Talks</span><span>·</span><span>Answers</span><span>·</span><span>Gives gifts</span>
          </p>
        </div>
        <div id="demo" className="mx-auto w-full max-w-[400px] scroll-mt-6 lg:mx-0 lg:max-w-[min(400px,calc((100svh-230px)*0.5625))]" style={{ animation: 'riseIn 1.1s var(--ease) .5s both' }}>
          <VideoStage ref={stage} enabled={videoEnabled} />
        </div>
      </div>
    </section>
  )
}

/* ─────────────── HURRY ticker ─────────────── */
export function Ticker({ tone = 'red' }: { tone?: 'red' | 'gold' }) {
  const items = ['Limited Santas available', 'Hurry up', 'Wait… Santa can talk?!', 'Book your Santa today', 'Christmas 2026']
  const row = [...items, ...items, ...items, ...items]
  return (
    <div aria-label="Limited Santas available — hurry up" role="note"
      className={`relative z-10 overflow-hidden border-y py-3.5 ${tone === 'red' ? 'border-[#ffd98f]/40 bg-gradient-to-r from-[#8e0b22] via-[#c8102e] to-[#8e0b22] text-white' : 'border-gold/40 bg-gradient-to-r from-[#f6e3b4] via-[#fff3d6] to-[#f6e3b4] text-[#7a0c1e]'}`}>
      <div className="marquee flex w-max items-center gap-8" style={{ ['--dur' as string]: '38s' }} aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center gap-8">
            {row.map((t, i) => (
              <span key={`${k}-${i}`} className="flex items-center gap-8 whitespace-nowrap font-serif text-[18px] italic sm:text-[21px]">
                {i % items.length === 1 ? <strong className="not-italic font-sans text-[14px] font-black uppercase tracking-[0.2em] text-[#ffd36b]">{t}!</strong> : t}
                <Sparkles size={16} className="opacity-70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─────────────── 04 · STORY ─────────────── */
export function Story() {
  return (
    <section id="story" aria-labelledby="story-title" className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-bg via-bg2 to-bg" />
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="relative order-2 lg:order-1">
          <div className="reveal relative overflow-hidden rounded-[36px] shadow-[0_40px_80px_-40px_rgba(90,8,20,.6)]">
            <picture>
              <img src={img('santa-children', 941)} srcSet={imgSet('santa-children', [540, 941])} sizes="(max-width: 1024px) 92vw, 560px" alt="Santa handing a green and gold gift to laughing children beside a Christmas tree (promotional illustration)" loading="lazy" width={941} height={1672} className="aspect-[4/5] w-full object-cover object-[50%_30%]" />
            </picture>
          </div>
          <div className="glass reveal absolute -bottom-6 right-3 max-w-[260px] rounded-3xl p-5 sm:-right-6" style={{ ['--d' as string]: '.2s' }}>
            <p className="font-serif text-[20px] italic leading-snug">“A little conversation. A big surprise.”</p>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <Kicker>The Talk with Santa experience</Kicker>
          <h2 id="story-title" className="h-section reveal mt-5" style={{ ['--d' as string]: '.1s' }}>More Than a Gift. <em className="text-gradient-red font-serif italic">A Christmas Memory.</em></h2>
          <p className="lead reveal mt-6 max-w-[480px]" style={{ ['--d' as string]: '.2s' }}>
            Santa greets every child, listens to their wishes, answers their questions and ends with a surprise they will talk about all year.
          </p>
          <div className="reveal mt-8 flex flex-wrap gap-3" style={{ ['--d' as string]: '.3s' }}>
            <a href="#book" className="btn-primary"><Gift size={18} aria-hidden /> Bring the Magic Home</a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── 05 · FEATURES ─────────────── */
const FEATURES = [
  { icon: Ear, t: 'I Listen.', d: 'Every wish, every question.', art: { kind: 'img' as const, src: img('santa-children', 540), pos: '72% 40%' } },
  { icon: Mic, t: 'I Talk.', d: 'A warm, festive Santa voice.', art: { kind: 'img' as const, src: posterSrc('santa-can-talk', 480), pos: '70% 30%' } },
  { icon: MessageCircleQuestion, t: 'I Answer.', d: 'Friendly answers to curious questions.', art: { kind: 'cut' as const, src: img('santa-red', 480) } },
  { icon: Gift, t: 'I Give Gifts.', d: 'A surprise to end every chat.', art: { kind: 'cut' as const, src: img('santa-gold', 480) } },
]
export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="relative isolate overflow-hidden py-24 text-white sm:py-32">
      <BgArt name="bg-ornaments" parallax={0.08} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[rgb(var(--bg))] via-transparent to-[rgb(var(--bg))] opacity-90" />
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-[640px]">
          <Kicker light>Wait… Santa can talk?!</Kicker>
          <h2 id="features-title" className="h-section reveal mt-5 text-white" style={{ ['--d' as string]: '.1s' }}>Your Questions. <em className="font-serif italic text-[#ffd98f]">Santa’s Answers.</em></h2>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <li key={f.t} className="reveal group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[30px] p-6 ring-1 ring-white/15 transition-transform duration-700 ease-lux hover:-translate-y-2"
              style={{ ['--d' as string]: `${i * 0.1}s`, background: 'linear-gradient(180deg, rgba(255,214,140,.16), rgba(80,6,18,.55))' }}>
              {f.art.kind === 'img'
                ? <img src={f.art.src} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1200ms] ease-lux group-hover:scale-105" style={{ objectPosition: f.art.pos }} />
                : <img src={f.art.src} alt="" loading="lazy" className="absolute -top-2 left-1/2 -z-20 h-[88%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,.45)] transition-transform duration-[1200ms] ease-lux group-hover:-translate-y-2 group-hover:scale-105" />}
              <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#2a0309]/95 via-[#2a0309]/30 to-transparent" />
              <span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-white/15 backdrop-blur-md"><f.icon size={20} /></span>
              <h3 className="display text-[30px] leading-none">{f.t}</h3>
              <p className="mt-2 text-[14.5px] text-white/80">{f.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ─────────────── 07 · SALES ─────────────── */
function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id) }, [])
  const diff = Math.max(0, target - now)
  return { done: diff === 0, d: Math.floor(diff / 864e5), h: Math.floor((diff / 36e5) % 24), m: Math.floor((diff / 6e4) % 60), s: Math.floor((diff / 1e3) % 60) }
}
export function Sales() {
  const c = useCountdown(CHRISTMAS_IST)
  return (
    <section id="stock" aria-labelledby="stock-title" className="relative isolate overflow-hidden py-24 text-white sm:py-28">
      <BgArt name="bg-gifts" parallax={0.1} position="70% 60%" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#3a0410]/85 via-[#3a0410]/45 to-transparent" />
      <div className="mx-auto grid max-w-[1200px] items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1.2fr_.8fr]">
        <div>
          <HurryBadge className="reveal" />
          <h2 id="stock-title" className="h-section reveal mt-6" style={{ ['--d' as string]: '.1s' }}>Limited Santas. <em className="font-serif italic text-[#ffd98f]">Unlimited Christmas Magic.</em></h2>
          <p className="reveal mt-5 max-w-[460px] text-[16.5px] leading-relaxed text-white/85" style={{ ['--d' as string]: '.2s' }}>{STOCK.note}</p>
          <div className="reveal mt-8" style={{ ['--d' as string]: '.3s' }}>
            <p className="kicker text-white/70">{c.done ? 'Merry Christmas!' : 'Countdown to Christmas Day · IST'}</p>
            <div role="timer" aria-label={`${c.d} days, ${c.h} hours, ${c.m} minutes until Christmas Day`} className="mt-3 flex gap-2.5 sm:gap-3">
              {([[c.d, 'Days'], [c.h, 'Hrs'], [c.m, 'Min'], [c.s, 'Sec']] as const).map(([v, l]) => (
                <div key={l} className="w-[70px] rounded-2xl border border-white/25 bg-white/10 py-3 text-center backdrop-blur-md sm:w-[84px]">
                  <span className="display block text-[30px] tabular-nums leading-none sm:text-[38px]">{String(v).padStart(2, '0')}</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">{l}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-white/55">Counts down to Christmas Day — not a booking deadline.</p>
          </div>
          <div className="reveal mt-9 flex flex-col gap-3 sm:flex-row" style={{ ['--d' as string]: '.4s' }}>
            <a href="#book" className="btn-primary !px-8 !py-4 !text-[16px]"><Gift size={18} aria-hidden /> Book Your Santa Now</a>
            <a href={telHref} className="btn-glass"><Phone size={17} aria-hidden /> Call {CONTACT.phoneDisplay}</a>
          </div>
        </div>
        <div className="relative hidden h-[560px] lg:block">
          <img src={img('santa-gold', 1024)} srcSet={imgSet('santa-gold', [480, 1024])} sizes="400px" alt="Santa holding a golden gift" loading="lazy" className="absolute bottom-0 right-0 h-full w-auto object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.5)]" style={{ animation: 'floaty 6s ease-in-out infinite' }} />
        </div>
      </div>
    </section>
  )
}
